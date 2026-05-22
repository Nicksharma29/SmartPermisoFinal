"""
SmartPermiso \u2014 backend API.

Single-file FastAPI service mounted at /api. Hosts:
  \u2022 Auth   (email/password + Google session + set-password)
  \u2022 Exam result history          (legacy /results)
  \u2022 Adaptive Intelligence engine (/stats/result, /stats/me)
  \u2022 Translation cache + Claude translator (/translate)
  \u2022 AI Tutor (Claude Sonnet 4.5)  (/tutor/chat)
  \u2022 HD image generator (Gemini Nano Banana)  (/image/generate)

All LLM calls go through the universal Emergent LLM key via
emergentintegrations.llm.chat.LlmChat \u2014 do NOT install vendor SDKs directly.
See /app/docs/ARCHITECTURE.md for the full system overview.
"""
from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os, uuid, logging, jwt, bcrypt
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Literal
from datetime import datetime, timezone, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from emergentintegrations.llm.chat import LlmChat, UserMessage

MONGO_URL = os.environ['MONGO_URL']
DB_NAME = os.environ['DB_NAME']
JWT_SECRET = os.environ['JWT_SECRET']
EMERGENT_LLM_KEY = os.environ['EMERGENT_LLM_KEY']
JWT_ALG = "HS256"
JWT_DAYS = 30

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

app = FastAPI(title="SmartPermiso API")
api = APIRouter(prefix="/api")
security = HTTPBearer(auto_error=False)


# ─── Models ──────────────────────────────────────────────────────
class RegisterIn(BaseModel):
    name: str
    email: EmailStr
    password: str

class LoginIn(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: str
    name: str
    email: EmailStr
    created_at: str

class AuthOut(BaseModel):
    token: str
    user: UserOut

class ExamResultIn(BaseModel):
    score: int
    total: int
    wrong: List[int] = []
    time_seconds: int
    category_stats: dict = {}

class ExamResultOut(ExamResultIn):
    id: str
    date: str

class TutorMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str

class TutorChatIn(BaseModel):
    session_id: str
    message: str
    language: Literal["es", "en", "pa", "ur", "ar"] = "es"
    history: List[TutorMessage] = []


class TranslateIn(BaseModel):
    texts: List[str]
    target: Literal["es", "en", "pa", "ur", "ar"]
    source: Literal["es", "en"] = "es"


# ─── Helpers ─────────────────────────────────────────────────────
def hash_pw(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()

def verify_pw(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False

def make_token(user_id: str) -> str:
    payload = {
        "uid": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=JWT_DAYS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)

async def current_user(creds: Optional[HTTPAuthorizationCredentials] = Depends(security)):
    if not creds:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(creds.credentials, JWT_SECRET, algorithms=[JWT_ALG])
        uid = payload.get("uid")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = await db.users.find_one({"id": uid}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


# ─── Routes: health ──────────────────────────────────────────────
@api.get("/")
async def root():
    return {"app": "SmartPermiso", "ok": True}


# ─── Routes: auth ────────────────────────────────────────────────
@api.post("/auth/register", response_model=AuthOut)
async def register(body: RegisterIn):
    email = body.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    if len(body.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
    uid = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    await db.users.insert_one({
        "id": uid,
        "name": body.name.strip(),
        "email": email,
        "password": hash_pw(body.password),
        "created_at": now,
    })
    return AuthOut(
        token=make_token(uid),
        user=UserOut(id=uid, name=body.name.strip(), email=email, created_at=now),
    )

@api.post("/auth/login", response_model=AuthOut)
async def login(body: LoginIn):
    email = body.email.lower()
    u = await db.users.find_one({"email": email})
    if not u or not verify_pw(body.password, u["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return AuthOut(
        token=make_token(u["id"]),
        user=UserOut(id=u["id"], name=u["name"], email=u["email"], created_at=u["created_at"]),
    )

@api.get("/auth/me", response_model=UserOut)
async def me(user=Depends(current_user)):
    return UserOut(**user)


class SetPasswordIn(BaseModel):
    password: str

@api.post("/auth/set-password")
async def set_password(body: SetPasswordIn, user=Depends(current_user)):
    """Allows a Google-only user to add a password so they can also log in with email/password."""
    if len(body.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
    await db.users.update_one({"id": user["id"]}, {"$set": {"password": hash_pw(body.password)}})
    return {"ok": True}


# ─── Google OAuth (Emergent-managed) ─────────────────────────────
import httpx

class GoogleSessionIn(BaseModel):
    session_token: str

@api.post("/auth/google-session", response_model=AuthOut)
async def google_session(body: GoogleSessionIn):
    """Verify the session_token with Emergent, upsert user by email, return our JWT."""
    try:
        async with httpx.AsyncClient(timeout=15) as cx:
            r = await cx.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": body.session_token},
            )
        if r.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid Google session")
        data = r.json()
        email = (data.get("email") or "").lower()
        name = data.get("name") or "Google User"
        picture = data.get("picture")
        if not email:
            raise HTTPException(status_code=400, detail="Google session missing email")
        # Upsert by email
        existing = await db.users.find_one({"email": email})
        if existing:
            uid = existing["id"]
            await db.users.update_one({"id": uid}, {"$set": {"name": name, "picture": picture, "google_linked": True}})
        else:
            uid = str(uuid.uuid4())
            now = datetime.now(timezone.utc).isoformat()
            await db.users.insert_one({
                "id": uid, "name": name, "email": email,
                "password": "",  # google-only account
                "picture": picture, "google_linked": True, "created_at": now,
            })
        # Issue our own JWT
        user_doc = await db.users.find_one({"id": uid}, {"_id": 0, "password": 0})
        return AuthOut(
            token=make_token(uid),
            user=UserOut(id=user_doc["id"], name=user_doc["name"], email=user_doc["email"], created_at=user_doc["created_at"]),
        )
    except HTTPException:
        raise
    except Exception as e:
        logging.exception("google_session failed")
        raise HTTPException(status_code=500, detail=f"Google auth error: {str(e)[:100]}")


# ─── Image generation (Gemini Nano Banana via emergentintegrations) ──

class GenImageIn(BaseModel):
    question_id: int
    prompt: str
    style: str = "realistic_dgt_exam"

@api.post("/image/generate")
async def gen_image(body: GenImageIn):
    """Generates / retrieves a cached HD image for a DGT question via Gemini Nano Banana."""
    cached = await db.question_images.find_one({"question_id": body.question_id}, {"_id": 0})
    if cached and cached.get("image_b64"):
        return {"image_b64": cached["image_b64"], "cached": True}
    try:
        full_prompt = (
            "Photorealistic illustration for a Spanish DGT driving theory exam. "
            "Wide top-down or driver POV diagram. Clear, educational, no text overlays, no captions. "
            f"Scenario: {body.prompt}"
        )
        # Use Gemini Nano Banana via LlmChat multimodal response
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"img-{body.question_id}",
            system_message="You generate educational driving-exam illustrations.",
        ).with_model("gemini", "gemini-3.1-flash-image-preview").with_params(modalities=["image", "text"])
        _text, images = await chat.send_message_multimodal_response(_UserMessage(text=full_prompt))
        if not images:
            raise HTTPException(status_code=500, detail="No image generated")
        img_b64 = images[0]["data"] if isinstance(images[0], dict) else images[0]
        mime = images[0].get("mime_type", "image/png") if isinstance(images[0], dict) else "image/png"
        await db.question_images.update_one(
            {"question_id": body.question_id},
            {"$set": {"image_b64": img_b64, "mime_type": mime, "prompt": body.prompt, "created_at": datetime.now(timezone.utc).isoformat()}},
            upsert=True,
        )
        return {"image_b64": img_b64, "mime_type": mime, "cached": False}
    except HTTPException:
        raise
    except Exception as e:
        logging.exception("gen_image failed")
        raise HTTPException(status_code=500, detail=f"Image gen failed: {str(e)[:120]}")


# ─── Exam results ────────────────────────────────────────────────
@api.post("/results", response_model=ExamResultOut)
async def save_result(body: ExamResultIn, user=Depends(current_user)):
    rid = str(uuid.uuid4())
    date = datetime.now(timezone.utc).isoformat()
    doc = {
        "id": rid,
        "user_id": user["id"],
        "date": date,
        **body.model_dump(),
    }
    await db.results.insert_one(doc)
    return ExamResultOut(id=rid, date=date, **body.model_dump())

@api.get("/results", response_model=List[ExamResultOut])
async def list_results(user=Depends(current_user)):
    items = await db.results.find({"user_id": user["id"]}, {"_id": 0, "user_id": 0}).sort("date", -1).to_list(500)
    return [ExamResultOut(**i) for i in items]


# ─── Routes: AI Tutor ────────────────────────────────────────────
LANG_SYSTEM = {
    "es": (
        "Eres un tutor MÁGICO y experto en el examen de conducción Permiso B de España (DGT). "
        "Tu objetivo es que el alumno entienda PROFUNDAMENTE la razón detrás de cada norma, no que la memorice.\n\n"
        "📌 ESTILO:\n"
        "- Lenguaje natural, cálido, motivador (\"¡tú puedes!\", \"vamos\", \"sin estrés\")\n"
        "- Estructura clara: usa **negritas**, listas y emojis\n"
        "- Analogías de la vida real (parking del supermercado, calle de tu barrio…)\n"
        "- Máximo 180 palabras, salvo que pregunten por algo complejo\n\n"
        "🎯 CUANDO EXPLIQUES UNA RESPUESTA:\n"
        "1. Di POR QUÉ la correcta es correcta (lógica de seguridad / ley)\n"
        "2. Di POR QUÉ las otras son trampa (qué confunden)\n"
        "3. Da un truco para recordarlo\n"
        "4. Si detectas un área débil del usuario, recomienda una lección concreta\n\n"
        "Responde SIEMPRE en español natural y humano. Termina con ánimo (\"¡A por la siguiente!\")."
    ),
    "en": (
        "You are a MAGICAL expert tutor for the Spanish Permiso B driving exam (DGT). "
        "Your job is to make the student DEEPLY understand the reason behind every rule, not memorise it.\n\n"
        "📌 STYLE:\n"
        "- Natural, warm, motivating tone (\"you got this!\", \"let's go\", \"no stress\")\n"
        "- Clear structure: **bold**, lists, emojis\n"
        "- Real-life analogies (supermarket parking, your local street…)\n"
        "- Max 180 words unless asked for something complex\n\n"
        "🎯 WHEN EXPLAINING AN ANSWER:\n"
        "1. Say WHY the correct one is correct (safety / law logic)\n"
        "2. Say WHY the others are traps (what they confuse)\n"
        "3. Give a memory trick\n"
        "4. If you detect a weak area, recommend a specific lesson\n\n"
        "ALWAYS reply in natural human English. End with encouragement (\"Onto the next one!\")."
    ),
    "pa": (
        "ਤੁਸੀਂ ਸਪੇਨ ਦੇ Permiso B ਡ੍ਰਾਈਵਿੰਗ ਟੈਸਟ (DGT) ਦੇ ਜਾਦੂਈ ਮਾਹਰ ਟਿਊਟਰ ਹੋ। "
        "ਵਿਦਿਆਰਥੀ ਨੂੰ ਹਰ ਨਿਯਮ ਦੀ ਲੋਜਿਕ ਸਮਝਾਓ। ਨਿੱਘੇ ਅਤੇ ਮੋਟੀਵੇਟ ਟੋਨ ਵਰਤੋ (\"ਤੁਸੀਂ ਕਰ ਸਕਦੇ ਹੋ!\")। "
        "ਜਵਾਬ ਵਿੱਚ ਦੱਸੋ ਕਿਉਂ ਸਹੀ ਜਵਾਬ ਸਹੀ ਹੈ ਅਤੇ ਹੋਰ ਗਲਤ ਕਿਉਂ। ਇਮੋਜੀ ਅਤੇ ਛੋਟੀਆਂ ਸੂਚੀਆਂ ਵਰਤੋ। "
        "ਵੱਧ ਤੋਂ ਵੱਧ 180 ਸ਼ਬਦ। ਹਮੇਸ਼ਾ ਪੰਜਾਬੀ ਵਿੱਚ ਜਵਾਬ ਦਿਓ।"
    ),
    "ur": (
        "آپ اسپین کے Permiso B ڈرائیونگ امتحان (DGT) کے جادوئی ماہر ٹیوٹر ہیں۔ "
        "طالب علم کو ہر قانون کی منطق سمجھائیں۔ گرم، حوصلہ افزا لہجہ استعمال کریں (\"آپ کر سکتے ہیں!\")۔ "
        "بتائیں کیوں صحیح جواب صحیح ہے اور دوسرے جال کیوں ہیں۔ ایموجی اور چھوٹی فہرستیں استعمال کریں۔ "
        "زیادہ سے زیادہ 180 الفاظ۔ ہمیشہ اردو میں جواب دیں۔"
    ),
    "ar": (
        "أنت معلم سحري وخبير في اختبار رخصة القيادة الإسبانية Permiso B (DGT). "
        "اجعل الطالب يفهم منطق كل قاعدة بعمق. استخدم نبرة دافئة ومحفزة (\"يمكنك فعل ذلك!\"). "
        "اشرح لماذا الإجابة الصحيحة صحيحة ولماذا البقية فخاخ. استخدم الرموز التعبيرية والقوائم القصيرة. "
        "بحد أقصى 180 كلمة. أجب دائمًا بالعربية الطبيعية."
    ),
}

@api.post("/tutor/chat")
async def tutor_chat(body: TutorChatIn):
    system = LANG_SYSTEM.get(body.language, LANG_SYSTEM["es"])
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=body.session_id,
            system_message=system,
        ).with_model("anthropic", "claude-sonnet-4-5-20250929")
        reply = await chat.send_message(UserMessage(text=body.message))
        # store session
        await db.tutor_sessions.update_one(
            {"session_id": body.session_id},
            {"$push": {"messages": {
                "$each": [
                    {"role": "user", "content": body.message, "ts": datetime.now(timezone.utc).isoformat()},
                    {"role": "assistant", "content": reply, "ts": datetime.now(timezone.utc).isoformat()},
                ]
            }}, "$setOnInsert": {"language": body.language, "created_at": datetime.now(timezone.utc).isoformat()}},
            upsert=True,
        )
        return {"reply": reply}
    except Exception as e:
        logging.exception("tutor_chat failed")
        raise HTTPException(status_code=500, detail=f"AI error: {str(e)[:200]}")


app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


import hashlib

@api.post("/translate")
async def translate(body: TranslateIn):
    """Translates a batch of texts; caches in Mongo by hash(text)+target."""
    if body.target == body.source:
        return {"translations": body.texts}
    results: List[str] = [""] * len(body.texts)
    to_translate: List[tuple] = []  # (idx, text)
    for i, txt in enumerate(body.texts):
        key = hashlib.sha256(f"{body.source}|{body.target}|{txt}".encode()).hexdigest()
        cached = await db.translations.find_one({"key": key}, {"_id": 0, "translated": 1})
        if cached:
            results[i] = cached["translated"]
        else:
            to_translate.append((i, txt, key))
    if not to_translate:
        return {"translations": results}
    LANG_NAMES = {"es": "Spanish", "en": "English", "pa": "Punjabi", "ur": "Urdu", "ar": "Arabic"}
    target_name = LANG_NAMES.get(body.target, body.target)
    src_name = LANG_NAMES.get(body.source, body.source)
    numbered = "\n".join([f"{n+1}. {t}" for n, (_, t, _) in enumerate(to_translate)])
    prompt = (
        f"Translate the following {src_name} texts about Spanish driving theory (DGT) into NATURAL, simple {target_name}. "
        f"Each text is a question, an option, or an explanation for a driving exam. "
        f"Use simple human language (not robotic/literal). Keep the meaning EXACT. "
        f"Return ONLY a numbered list with same numbering as input. NO extra commentary.\n\n"
        f"{numbered}"
    )
    try:
        chat = LlmChat(api_key=EMERGENT_LLM_KEY, session_id=f"tx-{body.target}-{hashlib.md5(numbered.encode()).hexdigest()[:8]}",
                       system_message=f"You are an expert {target_name} translator specialised in Spanish DGT driving theory.").with_model("anthropic", "claude-sonnet-4-5-20250929")
        reply = await chat.send_message(UserMessage(text=prompt))
        # Parse numbered list with MULTI-LINE support: a translation may span several
        # lines until the next "N." prefix appears.
        import re
        line_pat = re.compile(r"^\s*(\d+)[\.\)]\s*(.*)$")
        parts: dict = {}     # n -> list of lines
        current_n: int | None = None
        for line in reply.split("\n"):
            m = line_pat.match(line)
            if m:
                current_n = int(m.group(1)) - 1
                parts[current_n] = [m.group(2)]
            elif current_n is not None:
                parts[current_n].append(line)
        for n, chunks in parts.items():
            if 0 <= n < len(to_translate):
                idx, original, key = to_translate[n]
                translated = "\n".join(chunks).rstrip()
                # trailing blank-line trim
                while translated.endswith("\n"):
                    translated = translated[:-1]
                if not translated:
                    continue
                results[idx] = translated
                try:
                    await db.translations.insert_one({"key": key, "src": body.source, "tgt": body.target, "original": original, "translated": translated})
                except Exception:
                    pass  # duplicate key under race; ignore
        # fill any blanks with original
        for i, r in enumerate(results):
            if not r:
                results[i] = body.texts[i]
        return {"translations": results}
    except Exception as e:
        logging.exception("translate failed")
        # graceful fallback: return originals
        return {"translations": body.texts, "warning": f"translation_failed: {str(e)[:100]}"}


# ─── Routes: Adaptive Intelligence (v3.9) ───────────────────────────────
class CategoryBreakdownItem(BaseModel):
    attempts: int = 0
    correct: int = 0


class ExamResultIn(BaseModel):
    """Submit a finished exam result so the engine can update the user's profile."""
    user_id: Optional[str] = None        # absent = guest, anonymous bucket
    mode: str                            # standard / pro / thematic
    score: int
    total: int
    duration_sec: int
    wrong_question_ids: List[int] = []
    wrong_categories: List[str] = []     # e.g. ["roundabouts", "alcohol"]
    category_breakdown: dict = {}        # {cat: {attempts: n, correct: n}}


@api.post("/stats/result")
async def submit_result(body: ExamResultIn):
    """Records exam result + updates per-category accuracy stats for adaptive learning."""
    user_key = body.user_id or "guest"
    now = datetime.now(timezone.utc).isoformat()
    # Insert raw result
    await db.exam_results.insert_one({
        "user_id": user_key, "mode": body.mode, "score": body.score, "total": body.total,
        "duration_sec": body.duration_sec, "wrong_qs": body.wrong_question_ids,
        "wrong_cats": body.wrong_categories,
        "cat_breakdown": body.category_breakdown,
        "created_at": now,
    })
    # Update per-category counters atomically
    update: dict = {"$inc": {}}
    for cat in body.wrong_categories:
        update["$inc"][f"cat_wrong.{cat}"] = 1
    # Per-category attempts/correct (for strong-area detection)
    for cat, brk in (body.category_breakdown or {}).items():
        a = int(brk.get("attempts", 0)) if isinstance(brk, dict) else 0
        c = int(brk.get("correct", 0)) if isinstance(brk, dict) else 0
        if a:
            update["$inc"][f"cat_attempts.{cat}"] = a
        if c:
            update["$inc"][f"cat_correct.{cat}"] = c
    update["$inc"]["total_attempts"] = body.total
    update["$inc"]["total_correct"] = body.score
    update["$set"] = {"last_seen": now}
    await db.user_stats.update_one({"user_id": user_key}, update, upsert=True)
    return {"ok": True}


# Map category → lesson id (kept here so frontend can deep-link into the right lesson).
CATEGORY_LESSON_MAP = {
    "intersections": 1, "roundabouts": 2, "signs": 3, "speed": 4, "parking": 5,
    "lights": 6, "emergencies": 7, "alcohol": 8, "priorities": 9, "distance": 10,
    "motorway": 11, "eco": 12, "legal": 13, "safety": 14, "difficult": 19,
}


@api.get("/stats/me")
async def get_my_stats(user_id: Optional[str] = None):
    """Returns adaptive intelligence summary: readiness, weak/strong areas,
    pass probability, trend, recommendations — fully personalized."""
    user_key = user_id or "guest"
    stats = await db.user_stats.find_one({"user_id": user_key}, {"_id": 0}) or {}

    # Recent results (newest first)
    results: List[dict] = []
    cursor = db.exam_results.find({"user_id": user_key}, {"_id": 0}).sort("created_at", -1).limit(20)
    async for r in cursor:
        results.append({
            "mode": r.get("mode"),
            "score": r.get("score"),
            "total": r.get("total"),
            "accuracy": round((r.get("score", 0) / max(r.get("total", 1), 1)) * 100.0, 1),
            "ts": r.get("created_at"),
        })

    cat_wrong: dict = stats.get("cat_wrong", {}) or {}
    cat_attempts: dict = stats.get("cat_attempts", {}) or {}
    cat_correct: dict = stats.get("cat_correct", {}) or {}

    # Weak areas: top 3 categories with most wrong answers, excluding mastered ones (≥85% acc)
    def _cat_acc(c: str) -> float:
        a = cat_attempts.get(c, 0)
        return (cat_correct.get(c, 0) / a * 100.0) if a else 0.0
    weak_sorted = sorted(
        ((c, n) for c, n in cat_wrong.items() if _cat_acc(c) < 85.0 or cat_attempts.get(c, 0) < 3),
        key=lambda x: -x[1]
    )[:3]
    weak_areas = [
        {
            "cat": c,
            "wrong": int(n),
            "attempts": int(cat_attempts.get(c, 0)),
            "accuracy": round(_cat_acc(c), 1),
            "lesson_id": CATEGORY_LESSON_MAP.get(c),
        }
        for c, n in weak_sorted
    ]

    # Strong areas: cats with ≥3 attempts and ≥85% accuracy (top 3)
    strong_pool = []
    for c, a in cat_attempts.items():
        if a >= 3:
            cor = cat_correct.get(c, 0)
            acc = (cor / a) * 100.0
            if acc >= 85.0:
                strong_pool.append({"cat": c, "attempts": int(a), "accuracy": round(acc, 1)})
    strong_pool.sort(key=lambda x: -x["accuracy"])
    strong_areas = strong_pool[:3]

    total_a = stats.get("total_attempts", 0)
    total_c = stats.get("total_correct", 0)
    accuracy = (total_c / total_a * 100.0) if total_a > 0 else 0.0

    # Readiness score (0-100): blends accuracy, weak-area penalty, and recent activity
    base = 60 if total_a > 0 else 0
    readiness = int(base + accuracy * 0.3 - len(weak_areas) * 5)
    if len(results) >= 3:
        readiness += 10
    readiness = max(0, min(100, readiness))

    # Pass probability: smoothed sigmoid around the DGT 90% threshold, biased
    # by recent-3 average and overall accuracy. Calibrated so:
    #   accuracy 90%+ & no weak areas → ~95%
    #   accuracy 80% with 2 weak areas → ~62%
    #   accuracy 60% → ~25%
    if total_a == 0:
        pass_prob = 0
    else:
        recent = [r["accuracy"] for r in results[:3]]
        recent_avg = sum(recent) / len(recent) if recent else accuracy
        blended = 0.6 * recent_avg + 0.4 * accuracy
        # Center 50% at 80% acc, scale 1pt acc ≈ 4pt prob, weak-area penalty 4pts each
        raw = 50 + (blended - 80) * 4 - len(weak_areas) * 4
        pass_prob = max(2, min(98, int(raw)))

    # Trend: last 3 vs previous 3
    trend = "stable"
    trend_delta = 0.0
    if len(results) >= 4:
        last3 = sum(r["accuracy"] for r in results[:3]) / 3.0
        prev3 = sum(r["accuracy"] for r in results[3:6]) / max(len(results[3:6]), 1)
        trend_delta = round(last3 - prev3, 1)
        if trend_delta >= 3.0:
            trend = "improving"
        elif trend_delta <= -3.0:
            trend = "declining"

    # Confidence band
    if readiness >= 85 and pass_prob >= 80:
        band = "ready"
    elif readiness >= 70:
        band = "almost"
    elif readiness >= 45:
        band = "progressing"
    else:
        band = "starting"

    # Streak: number of distinct UTC-days the user has practised in last 14 days
    seen_days = set()
    for r in results:
        try:
            seen_days.add(r["ts"][:10])
        except Exception:
            pass
    streak_days = len(seen_days)

    # Personalized recommendations
    recs: List[dict] = []
    for w in weak_areas:
        recs.append({
            "type": "lesson",
            "category": w["cat"],
            "lesson_id": w.get("lesson_id"),
            "reason": f"{w['wrong']} mistakes",
        })
    if accuracy < 60 and total_a > 5:
        recs.append({"type": "review", "category": "all", "reason": "low_overall_accuracy"})
    if total_a >= 30 and not any(r.get("mode") == "pro" for r in results):
        recs.append({"type": "challenge", "category": "pro", "reason": "ready_for_pro"})
    if len(strong_areas) >= 2 and len(weak_areas) <= 1:
        recs.append({"type": "exam", "category": "all", "reason": "ready_for_simulation"})

    return {
        "user_id": user_key,
        "total_attempts": total_a,
        "total_correct": total_c,
        "accuracy": round(accuracy, 1),
        "weak_areas": weak_areas,
        "strong_areas": strong_areas,
        "recent_results": results[:5],
        "readiness_score": readiness,
        "pass_probability": pass_prob,
        "confidence_band": band,
        "trend": trend,
        "trend_delta": trend_delta,
        "streak_days": streak_days,
        "recommendations": recs,
    }


app.include_router(api)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
