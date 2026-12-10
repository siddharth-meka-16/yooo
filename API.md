# API.md

All endpoints below are **planned** (none implemented yet).

### 1. `POST /api/chat` — **planned**
- **Screen:** `Ask` (typed Ask)
- **Request:** `{ "query": "string", "language"?: "string", "district"?: "string" }`
- **Response:** `{ "question": "string", "verdict": "string", "detail": "string", "sources"?: ["string"] }`

### 2. `POST /api/voice` — **planned**
- **Screen:** `Ask` (voice Ask)
- **Request:** `multipart/form-data` with `audio` (file) and optional `language`, `district`
- **Response:** `{ "transcript": "string", "verdict": "string", "detail": "string", "audioUrl"?: "string" }`

### 3. `POST /api/scan` — **planned**
- **Screen:** `Scan` (Leaf Scan)
- **Request:** `multipart/form-data` with `image` (file) and optional `crop`
- **Response:** `{ "condition": "string", "confidence": 0.0, "summary": "string", "guidance": ["string"] }`

### 4. `GET /api/weather-plan` — **planned**
- **Screen:** `Main` (Home weather & AI suggestions)
- **Request:** Query `?district=string` (or `?lat=number&lon=number`)
- **Response:** `{ "location": "string", "tempC": 0, "condition": "string", "rainPct": 0, "humidityPct": 0, "windKmh": 0, "suggestions": [{ "title": "string", "detail": "string" }] }`

### 5. `GET /api/recommend` — **planned**
- **Screen:** `Recommend` (Crop recommendations)
- **Request:** Query `?district=string&season=string`
- **Response:** `{ "crops": [{ "name": "string", "reason": "string", "fit": "string" }] }`

### 6. `GET /api/timeline` — **planned**
- **Screen:** `Timeline` (My Crop tasks & stage)
- **Request:** Query `?crop=string&sowingDate=YYYY-MM-DD`
- **Response:** `{ "crop": "string", "stage": "string", "stageIndex": 0, "tasks": [{ "title": "string", "window": "string" }] }`
