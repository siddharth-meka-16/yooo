# PLAN.md

## Checklist
- [ ] Typed Ask (`Ask` screen text query and response)
- [ ] Leaf Scan (`Scan` screen image upload and diagnosis)
- [ ] Weather and plan (`Main` screen live weather and today's AI suggestions)
- [ ] Voice (`Ask` screen voice capture and spoken reply)
- [ ] RAG (agronomy knowledge retrieval for grounded answers)
- [ ] Crop recommendations (`Recommend` screen crop suggestions)
- [ ] Timeline (`Timeline` / `My Crop` screen tasks and growth stage)
- [ ] Deployment (hosting setup, environment config, and `.gitignore`)

## Decisions
- UI design is locked (`ui-final`); all backend wiring goes through `frontend/api.js`.
- Keys stay in `.env`; model names stay in config.
- Responses must never include pesticide dosages or fabricated numbers.
- Git repo initialized on `main` (`origin` -> `yooo.git`), `.gitignore` created (ignoring `.env`), and `ui-final` tag set on the frontend commit.

## Known Problems
- `frontend/index.html` and `frontend/script.js` currently use hardcoded sample data and demo timers.
- Backend API, `frontend/api.js`, and `.env` are not created yet.
