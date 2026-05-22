# 🚦 SmartPermiso

> Premium intelligent learning platform for the Spanish DGT **Permiso B** theory exam — multilingual, AI-tutored, adaptive, and ready to scale.

[![Stack](https://img.shields.io/badge/stack-Expo%20%2B%20FastAPI%20%2B%20MongoDB-blue)]() [![Languages](https://img.shields.io/badge/i18n-ES%20%E2%80%A2%20EN%20%E2%80%A2%20PA%20%E2%80%A2%20UR%20%E2%80%A2%20AR-green)]() [![AI](https://img.shields.io/badge/AI-Claude%20Sonnet%204.5%20%2B%20Gemini%20Nano%20Banana-purple)]()

---

## ✨ Features

| Area | What it does |
|---|---|
| **310 DGT-style questions** | Standard, themed (15 categories), and PRO Hard mode |
| **5 languages with full RTL** | ES, EN, Punjabi, Urdu, Arabic — Urdu/Arabic flow right-to-left |
| **AI Tutor** (Claude Sonnet 4.5) | Conversational guidance with proactive weak-area chips |
| **Adaptive Intelligence** | Per-category accuracy, readiness score, pass-probability, trend, recommendations |
| **HD Question Visuals** | Lazy-loaded photorealistic images via Gemini Nano Banana |
| **DGT SVG library** | 25+ vector road signs (no emoji fallback) |
| **Custom Scenario SVGs** | 24+ situational diagrams (priorities, tunnels, mountain descent, etc.) |
| **Translation Engine** | Server-side Claude translation with MongoDB cache + background pre-warmer |
| **Auth** | Email/password + Emergent-managed Google SSO + Guest mode |
| **PWA-ready** | Installable manifest, offline-friendly translation cache |

---

## 🗂 Project structure

```
/app
├── backend/                    # FastAPI service (port 8001)
│   ├── server.py               # All API routes + business logic
│   ├── scripts/
│   │   └── warm_translations.py    # Pre-warms PA/UR/AR translation cache
│   ├── tests/                      # Backend pytest suite
│   └── requirements.txt        # Python deps (use pip freeze, never edit by hand)
│
├── frontend/                   # Expo SDK 54 (port 3000)
│   ├── app/                    # File-based routing (expo-router)
│   │   ├── (tabs)/             # Bottom-tab screens
│   │   │   ├── index.tsx       # 🏠 Home dashboard
│   │   │   ├── lessons.tsx     # 📚 Lesson list
│   │   │   ├── exam.tsx        # 📝 Standard / Pro / Themed exam runner
│   │   │   ├── tutor.tsx       # 🤖 AI Tutor chat
│   │   │   └── profile.tsx     # 👤 Profile + Readiness Widget
│   │   ├── auth.tsx            # Login / Register / Guest entry
│   │   ├── lesson/[id].tsx     # Single lesson detail
│   │   ├── signs.tsx           # DGT signs catalog
│   │   ├── mistakes.tsx        # Review wrong answers
│   │   ├── priority-map.tsx    # Priority decision diagram
│   │   ├── video.tsx           # Topic-based video viewer
│   │   └── _layout.tsx         # Root navigation + providers
│   │
│   └── src/
│       ├── components/
│       │   ├── ReadinessWidget.tsx       # Adaptive intelligence card
│       │   ├── HDImage.tsx               # Lazy-loaded Gemini image button
│       │   ├── DGTSigns.tsx              # 25+ official DGT vector signs
│       │   ├── QuestionScenarios.tsx     # 24+ situational SVG diagrams
│       │   ├── QuestionVisual.tsx        # Question visual dispatcher
│       │   ├── PriorityDiagram.tsx       # Interactive priority flowchart
│       │   ├── AnimatedScenario.tsx      # Educational SVG animations
│       │   ├── SvgAnimations.tsx         # Reusable SVG primitives
│       │   └── TranslationStatusBar.tsx  # Pre-warm progress banner
│       │
│       ├── contexts/
│       │   ├── AuthContext.tsx       # Token, user, exam history, guest limits
│       │   └── LanguageContext.tsx   # lang state + RTL + t() helper
│       │
│       ├── data/
│       │   ├── i18n.ts               # 5-language dictionary + LANG_LABELS
│       │   ├── lessons.ts            # 19 lessons + SIGNS metadata
│       │   ├── questions.ts          # Q1-100 base bank
│       │   ├── questionsExtra.ts     # Q101-200
│       │   ├── questionsV2.ts        # Q201-265
│       │   ├── questionsV3.ts        # Q266-310 advanced DGT-style traps
│       │   ├── proQuestions.ts       # 30 PRO Hard bilingual ES+EN questions
│       │   └── allQuestions.ts       # Unified bank (re-export)
│       │
│       ├── hooks/
│       │   ├── useTranslate.ts       # On-demand text translation hook (cached)
│       │   └── preTranslate.ts       # Background bulk-translation manager
│       │
│       ├── utils/storage/            # AsyncStorage / web localStorage shim
│       └── theme.ts                  # Color, radius, shadow, spacing tokens
│
├── docs/
│   ├── ARCHITECTURE.md         # System design, data flow, AI strategy
│   └── DEPLOYMENT.md           # Build + deploy guide (web / iOS / Android)
│
├── memory/
│   └── test_credentials.md     # Test accounts for QA
│
└── test_result.md              # Test agent ↔ main agent communication log
```

---

## 🚀 Quick start (local)

Assumes the Emergent container with MongoDB already running on `localhost:27017`.

```bash
# 1) Backend (port 8001)
cd /app/backend
pip install -r requirements.txt
sudo supervisorctl restart backend

# 2) Frontend (port 3000)
cd /app/frontend
yarn install
sudo supervisorctl restart expo

# 3) Verify
curl http://localhost:8001/api/stats/me?user_id=guest    # → 200 JSON
open http://localhost:3000                                # → SmartPermiso web preview
```

Fresh-install checklist (no missing deps, no broken imports):

```bash
# Backend
cd /app/backend && python -c 'import server' && echo OK
# Frontend bundle
cd /app/frontend && yarn tsc --noEmit --skipLibCheck   # type-check only
```

---

## 🔑 Environment variables

See [`backend/.env.example`](backend/.env.example) and [`frontend/.env.example`](frontend/.env.example).

**Never modify** the protected variables (`EXPO_PACKAGER_*`, `MONGO_URL` set by container).

| Variable | Side | Notes |
|---|---|---|
| `MONGO_URL` | backend | MongoDB connection string (`mongodb://localhost:27017`) |
| `DB_NAME` | backend | `test_database` |
| `JWT_SECRET` | backend | Long random string for token signing |
| `EMERGENT_LLM_KEY` | backend | Universal key for Claude + Gemini access |
| `EXPO_PUBLIC_BACKEND_URL` | frontend | API base URL (empty string in dev → `/api` proxied to 8001) |
| `EXPO_PACKAGER_PROXY_URL` | frontend | **DO NOT MODIFY** — Expo preview routing |
| `EXPO_PACKAGER_HOSTNAME` | frontend | **DO NOT MODIFY** — Expo preview hostname |

---

## 🛠 Maintenance

```bash
# Pre-warm translations for PA/UR/AR (idempotent, run after content changes)
cd /app/backend && python scripts/warm_translations.py

# View backend / frontend logs
tail -f /var/log/supervisor/backend.{out,err}.log
tail -f /var/log/supervisor/expo.{out,err}.log

# Restart services
sudo supervisorctl restart backend
sudo supervisorctl restart expo

# Run backend tests
cd /app/backend && pytest tests/ -v
```

---

## 📚 Further reading

- **[ARCHITECTURE.md](docs/ARCHITECTURE.md)** — Data flow, AI integrations, adaptive engine math, RTL strategy.
- **[DEPLOYMENT.md](docs/DEPLOYMENT.md)** — Build for web / EAS Android / EAS iOS.
- **[test_result.md](test_result.md)** — Live test status maintained by the testing sub-agent.

---

## 📝 License

Proprietary — © 2025 SmartPermiso. All rights reserved.
