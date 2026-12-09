# API Documentation

All endpoints: JSON, authenticated (Supabase session cookie, or local mode in development), Zod validated, errors shaped `{ "error": { "code": string, "message": string } }`.

| Method | Path | Purpose |
|---|---|---|
| GET/PUT | /api/profile | Read or upsert profile |
| GET/POST | /api/body | List (query `from`,`to`) or upsert measurement for a date |
| DELETE | /api/body/:id | Delete measurement |
| GET/POST | /api/meals | List by date range or create meal with items |
| DELETE | /api/meals/:id | Delete meal |
| GET/POST | /api/water | List or add water entry |
| DELETE | /api/water/:id | Delete entry |
| GET/PUT | /api/activity | Daily steps and calories burned |
| GET/POST | /api/exercise | Exercise sessions |
| GET/POST | /api/sleep | Sleep logs |
| GET/POST | /api/conditions, /api/medications | Medical history |
| GET/POST | /api/documents | Metadata plus upload (multipart) |
| POST | /api/coach | Ask a question. Body `{ message, conversationId? }` |
| GET/POST | /api/reports | List or generate `{ period, date }` |
| GET | /api/dashboard | Aggregated summary and wellness score |
| GET | /api/export | Download all user data as JSON |
| DELETE | /api/account | Delete all user data (requires `{ confirm: "DELETE" }`) |

Coach response:
```json
{ "reply": "string", "safetyLevel": "normal|caution|urgent|emergency",
  "citedFields": ["weight_kg@2026-12-08"], "dataGaps": ["height_cm"],
  "provider": "mock|openai", "disclaimer": "string" }
```
