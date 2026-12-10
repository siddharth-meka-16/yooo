# AGENTS.md

Rules for working in this repository:

- **Protected UI:** Never edit `frontend/index.html`, `frontend/style.css`, or `frontend/assets/`. Never move the `ui-final` tag. Connect data only through `frontend/api.js`.
- **New UI:** If a feature needs new UI, ask the user first before making changes.
- **Secrets & Config:** Store API keys only in `.env` (which must be gitignored). Put model names in config, not hardcoded.
- **Reliability:** Validate all inputs, set timeouts on requests, and show friendly errors.
- **Data Integrity:** Never show sample data as real or invent numbers.
- **Safety:** Never provide pesticide dosages.
- **Task Workflow:** Read `PLAN.md` at the start of every task and update it at the end.
