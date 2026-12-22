# Resume Evaluator API

FastAPI service for parsing resumes and job descriptions, matching candidate
evidence to role requirements, and returning a structured evaluation.

## Requirements

- Python 3.11 or newer
- UV
- A Groq API key

Create `Backend/.env` and set your Groq API key:

```dotenv
GROQ_API_KEY=your_groq_api_key
```

The default database is SQLite at `Backend/resume_evaluator.db`. Set
`DATABASE_URL` to a PostgreSQL connection URL to use PostgreSQL. The default
development CORS origins are `http://localhost:5173` and
`http://127.0.0.1:5173`; configure `FRONTEND_ORIGINS` as a comma-separated list
when they differ.

Session settings can also be overridden with `SESSION_COOKIE_NAME`,
`SESSION_EXPIRY_DAYS`, `COOKIE_SECURE`, and `COOKIE_SAMESITE`. The defaults are
a 14-day session, an HttpOnly cookie, `COOKIE_SECURE=false`, and
`COOKIE_SAMESITE=lax`; use secure cookie settings with HTTPS in production.

Do not commit API keys or real candidate data.

## Setup and run

```powershell
cd Backend
uv sync
uv run alembic upgrade head
uv run uvicorn app.main:app --reload
```

API docs are available at `http://127.0.0.1:8000/docs`; health is available at
`http://127.0.0.1:8000/health`.

## Endpoints

| Method | Path | Request | Response |
| --- | --- | --- | --- |
| `GET` | `/` | — | Welcome message and service status |
| `GET` | `/health` | — | Health status |
| `POST` | `/auth/signup` | JSON `full_name`, `email`, and `password` | Creates the account, sets a session cookie, and returns the user |
| `POST` | `/auth/signin` | JSON `email` and `password` | Starts a session and returns the user |
| `POST` | `/auth/logout` | Current session cookie, if present | Invalidates the session and clears the cookie |
| `GET` | `/auth/me` | Valid session cookie | Current user |
| `POST` | `/resume/upload` | Multipart field `file` (PDF or DOCX) | Filename, size, extracted text, and structured resume data |
| `POST` | `/job-description/analyze` | Multipart field `description` | Structured job title, skills, requirements, and responsibilities |
| `POST` | `/evaluation/analyze` | Multipart fields `resume_file` (PDF or DOCX) and `job_description` | Evaluation, score breakdown, eligibility, skill matches, and evidence |
| `GET` | `/evaluations/history` | Optional `limit`, `offset`, and `search` query parameters | Signed-in user's saved assessments |
| `GET` | `/evaluations/history/{record_id}` | UUID path parameter | One saved assessment and its full evaluation |
| `DELETE` | `/evaluations/history/{record_id}` | UUID path parameter | Deletes one of the signed-in user's assessments |
| `GET` | `/evaluations/usage` | Valid session cookie | Signed-in user's totals, score average, and recent activity |

The evaluation route extracts and analyzes both inputs, then runs the matching
and scoring services. It returns an evaluation response with the uploaded
filename and completion status. The standalone resume and job-description
routes return structured extraction results for workflows that need them
independently.

All resume, job-description, evaluation, history, and usage endpoints require a
valid signed-in session. Signup and signin create a server-side session and set
an HttpOnly cookie. Assessment history and usage data are scoped to the current
account. Signup passwords must be at least 12 characters.

## Evaluation behavior

The matching service compares required, preferred, and alternative skills with
resume evidence. Education and experience are assessed separately. The scoring
service weights skills at 60%, education at 20%, and experience at 20%, then
normalizes weights when an eligibility result is unavailable. The response
includes unverified criteria and whether the score is provisional or complete.

## CORS

The development CORS allowlist currently includes:

- `http://localhost:5173`
- `http://127.0.0.1:5173`

Add the deployed frontend origin to the allowlist before hosting the frontend
elsewhere.

## Privacy and production readiness

Resumes contain personal information. Uploaded resume content is processed in
memory. The API provides basic authentication and account-scoped assessment
history, but it does not include enterprise controls such as multi-factor
authentication, account recovery, rate limiting, configurable retention
policies, or configurable upload limits (the current maximum is 10 MB per
resume). Completed evaluation records are stored
in the configured database until deleted. Define appropriate access, retention,
and privacy controls before using candidate data in a deployed service. Use
human review; do not rely solely on an automated score for hiring decisions.
