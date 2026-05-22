"""
Pre-warm the translation cache for PA, UR, AR at deploy/build time.
Reads all content (questions, Pro questions, lessons, signs, scenario labels) from the
TypeScript data files via a static catalogue, then calls /api/translate to populate
the MongoDB cache so first-time users get instant translations.

Usage:
    python /app/backend/scripts/warm_translations.py [--lang ar,ur,pa] [--limit 50]

Idempotent: skips strings already cached.
"""
from __future__ import annotations
import argparse
import asyncio
import os
import sys
import json
import re
import hashlib
from typing import List
from pathlib import Path
from dotenv import load_dotenv

# Ensure backend imports are on path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
load_dotenv(Path(__file__).resolve().parents[1] / ".env")

from motor.motor_asyncio import AsyncIOMotorClient
from emergentintegrations.llm.chat import LlmChat, UserMessage

EMERGENT_LLM_KEY = os.environ["EMERGENT_LLM_KEY"]
MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ["DB_NAME"]

LANG_NAMES = {"es": "Spanish", "en": "English", "pa": "Punjabi", "ur": "Urdu", "ar": "Arabic"}

# ── Extract Spanish strings from frontend TS data files ────────────────────
FRONT = Path("/app/frontend/src/data")

def _extract_quoted(file_path: Path) -> List[str]:
    """Extract all single-quoted strings from a TS file (basic Spanish content)."""
    if not file_path.exists():
        return []
    txt = file_path.read_text(encoding="utf-8")
    # Match Q( and P() helper calls and capture their string args
    out: List[str] = []
    # Captures both standard 'string' and template-literal-free strings
    # We accept single or double quotes, escape-safe
    pat = re.compile(r"""(['"])((?:(?!\1)[^\\]|\\.)*)\1""")
    for m in pat.finditer(txt):
        s = m.group(2)
        # Skip very short or non-Spanish-looking strings
        if len(s) < 3:
            continue
        if not re.search(r"[a-záéíóúñü ]{3,}", s, re.I):
            continue
        if s.startswith(("http", "/", "#", "@", "{", "}", "data:")) or "px" in s and len(s) < 8:
            continue
        out.append(s)
    return out

def collect_spanish_strings() -> List[str]:
    """Aggregate all Spanish strings from the question/lesson/Pro/sign data."""
    sources = [
        FRONT / "questions.ts",
        FRONT / "questionsExtra.ts",
        FRONT / "questionsV2.ts",
        FRONT / "questionsV3.ts",
        FRONT / "proQuestions.ts",
        FRONT / "lessons.ts",
    ]
    all_strings: List[str] = []
    for s in sources:
        all_strings.extend(_extract_quoted(s))
    # de-dup, preserve order
    seen = set()
    dedup: List[str] = []
    SPANISH_WORDS = re.compile(r"\b(de|el|la|los|las|que|por|para|con|sin|cuando|si|no|sí|cómo|cuál|debe|tiene|debes|es|está|están|haz|haga|ten|señal|señales|carril|carretera|cruce|conducir|tráfico|aparcar|tráfico|peatón|conductor|prohibido|permitido|ceda|atender|adelantar|siempre|nunca|excepto|posición|circulación|preferencia|prioridad|distancia|velocidad|frenar|frenado|gasolinera|hospital|escolar|niños|niñas|prohibición)\b", re.I)
    for s in all_strings:
        if s in seen:
            continue
        seen.add(s)
        # Heuristic: accept ONLY strings that look distinctly Spanish.
        is_spanish = (
            bool(re.search(r"[áéíóúñ¿¡]", s, re.I))   # has Spanish-only chars
            or bool(SPANISH_WORDS.search(s))            # has Spanish content words
        )
        if is_spanish:
            dedup.append(s)
    return dedup


# ── Translate batches via Claude (mirrors the backend logic) ──────────────
async def translate_batch(texts: List[str], target: str) -> List[str]:
    target_name = LANG_NAMES[target]
    numbered = "\n".join([f"{n+1}. {t}" for n, t in enumerate(texts)])
    prompt = (
        f"Translate the following Spanish texts about Spanish driving theory (DGT) into NATURAL, simple {target_name}. "
        f"Each text is a question, an option, or an explanation for a driving exam. "
        f"Use simple human language (not robotic/literal). Keep the meaning EXACT. "
        f"Return ONLY a numbered list with same numbering as input. NO extra commentary.\n\n"
        f"{numbered}"
    )
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"warm-{target}-{hashlib.md5(numbered.encode()).hexdigest()[:8]}",
        system_message=f"You are an expert {target_name} translator specialised in Spanish DGT driving theory.",
    ).with_model("anthropic", "claude-sonnet-4-5-20250929")
    reply = await chat.send_message(UserMessage(text=prompt))
    # Multi-line aware parser
    line_pat = re.compile(r"^\s*(\d+)[\.\)]\s*(.*)$")
    parts: dict = {}
    current_n = None
    for line in reply.split("\n"):
        m = line_pat.match(line)
        if m:
            current_n = int(m.group(1)) - 1
            parts[current_n] = [m.group(2)]
        elif current_n is not None:
            parts[current_n].append(line)
    out = list(texts)
    for n, chunks in parts.items():
        if 0 <= n < len(texts):
            translated = "\n".join(chunks).rstrip()
            while translated.endswith("\n"):
                translated = translated[:-1]
            if translated:
                out[n] = translated
    return out


async def warm(target: str, all_texts: List[str], limit: int = 0) -> dict:
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DB_NAME]
    # find which strings already cached
    pending: List[str] = []
    cached = 0
    for s in all_texts:
        key = hashlib.sha256(f"es|{target}|{s}".encode()).hexdigest()
        existing = await db.translations.find_one({"key": key}, {"_id": 1})
        if existing:
            cached += 1
        else:
            pending.append(s)
    if limit > 0:
        pending = pending[:limit]
    print(f"[{target}] {cached} cached / {len(pending)} to translate (of {len(all_texts)} total)")
    if not pending:
        return {"target": target, "cached": cached, "translated": 0, "errors": 0}
    BATCH = 8
    translated = 0
    errors = 0
    for i in range(0, len(pending), BATCH):
        batch = pending[i:i+BATCH]
        try:
            out = await translate_batch(batch, target)
            for src, tgt in zip(batch, out):
                if tgt and tgt != src:
                    key = hashlib.sha256(f"es|{target}|{src}".encode()).hexdigest()
                    try:
                        await db.translations.update_one(
                            {"key": key},
                            {"$set": {"key": key, "src": "es", "tgt": target, "original": src, "translated": tgt}},
                            upsert=True,
                        )
                        translated += 1
                    except Exception as e:
                        errors += 1
                        print(f"  cache write error: {e}")
            print(f"[{target}] {min(i+BATCH, len(pending))}/{len(pending)} done")
        except Exception as e:
            errors += len(batch)
            print(f"  batch error: {e}")
        # Throttle
        await asyncio.sleep(0.3)
    return {"target": target, "cached": cached, "translated": translated, "errors": errors}


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--lang", default="pa,ur,ar", help="Comma-separated targets (pa,ur,ar)")
    ap.add_argument("--limit", type=int, default=0, help="Limit per language (0 = all)")
    ap.add_argument("--dry", action="store_true", help="Just print counts")
    args = ap.parse_args()

    texts = collect_spanish_strings()
    print(f"Collected {len(texts)} unique Spanish strings from frontend data files")
    if args.dry:
        for t in texts[:10]:
            print(f"  • {t[:80]}")
        return

    results = []
    for lang in args.lang.split(","):
        lang = lang.strip()
        if lang in ("es", "en"):
            continue
        r = await warm(lang, texts, limit=args.limit)
        results.append(r)
    print("\n=== SUMMARY ===")
    for r in results:
        print(f"  {r['target']}: cached={r['cached']}  newly_translated={r['translated']}  errors={r['errors']}")


if __name__ == "__main__":
    asyncio.run(main())
