# API.md

### 1. `GET /api/health` — **implemented**
- **Screen:** Backend readiness check
- **Response:** `{ "status": "ok" }`

### 2. `POST /api/chat` — **implemented**
- **Screen:** `Ask` (typed Ask)
- **Request:** `{ "message": "string (1..200 chars)", "language"?: "en|te|hi" }`
- **Response:** `{ "headline": "string (<=4 words)", "answer": "string (<=60 words)", "language": "en|te|hi" }`

### 3. `POST /api/scan` — **implemented**
- **Screen:** `Scan` (Leaf Scan)
- **Request:** `multipart/form-data` with `image` (jpeg/png/webp, <=5 MB) and optional `lang` (`en|te|hi`)
- **Response:** `{ "is_plant_leaf": true, "problem": "string", "confidence": "high|medium|low", "steps": ["string", "string"], "not_sure": false }`

### 4. `GET /api/plan` — **implemented**
- **Screen:** `Main` (Home weather & AI suggestions)
- **Request:** Query `?lat=number&lon=number&lang=en|te|hi` (falls back to Vijayawada if `lat`/`lon` omitted)
- **Response:** `{ "location": "Your location|Vijayawada", "is_fallback_location": false, "weather": { "temp_c": 0, "condition": "string", "rain_pct": 0, "humidity_pct": 0, "wind_kmh": 0 }, "actions": [{ "title": "string", "reason": "string" }] }`

### 5. `POST /api/voice` — **planned**
- **Screen:** `Ask` (voice Ask)
- **Request:** `multipart/form-data` with `audio` (file) and optional `language`, `district`
- **Response:** `{ "transcript": "string", "headline": "string", "answer": "string", "audioUrl"?: "string" }`

### 6. `GET /api/recommend` — **planned**
- **Screen:** `Recommend` (Crop recommendations)
- **Request:** Query `?district=string&season=string`
- **Response:** `{ "crops": [{ "name": "string", "reason": "string", "fit": "string" }] }`

### 7. `GET /api/timeline` — **planned**
- **Screen:** `Timeline` (My Crop tasks & stage)
- **Request:** Query `?crop=string&sowingDate=YYYY-MM-DD`
- **Response:** `{ "crop": "string", "stage": "string", "stageIndex": 0, "tasks": [{ "title": "string", "window": "string" }] }`
