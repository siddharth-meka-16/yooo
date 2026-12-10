# PLAN.md

## Checklist
- [x] Typed Ask (`Ask` screen text query and response via `POST /api/chat`)
- [x] Leaf Scan (`Scan` screen image upload and Gemini diagnosis via `POST /api/scan`)
- [x] Weather and plan (`Main` screen live Open-Meteo weather and 3 Groq actions via `GET /api/plan`)
- [ ] Voice (`Ask` screen voice capture and spoken reply)
- [ ] RAG (agronomy knowledge retrieval for grounded answers)
- [ ] Crop recommendations (`Recommend` screen crop suggestions)
- [ ] Timeline (`Timeline` / `My Crop` screen tasks and growth stage)
- [ ] Deployment (hosting setup, production environment config)

## Decisions
- UI design is locked (`ui-final`); all backend wiring goes through `frontend/api.js` (`frontend/script.js` only removes demo timers and loads `api.js`).
- Keys stay in `.env`; model names (`GROQ_MODEL`, `GEMINI_MODEL`) and limits stay in `backend/config.py` / `.env.example`.
- Responses never include pesticide or fertiliser dosages, made-up percentages, or fabricated numbers.
- Weather plans use Open-Meteo + Groq and are cached for 10 minutes; browser geolocation falls back to Vijayawada.

## Known Problems
- `Recommend`, `Timeline`, and `Voice` (`Ask` mic input) are not wired to backend endpoints yet.
- Live backend endpoints (`/api/health`, `/api/chat`, `/api/scan`, `/api/plan`) are verified; browser UI manual checks remain.
