# LLM Resume Evaluator

An AI-assisted resume evaluation product with a FastAPI backend and a React,
TypeScript, and Vite frontend. The backend extracts structured resume and job
information, compares skills and eligibility, and returns an explainable
evaluation for human review.

The frontend includes a public product landing page and information pages, plus
a signed-in workspace for running assessments, reviewing saved results, and
tracking recent activity. Its responsive interface uses a consistent navy and
teal visual theme across navigation, forms, dashboards, and assessment history.

## Project structure

```text
LLM_RESUME_Evaluator/
├── Backend/
│   ├── app/
│   │   ├── api/routes/       # Account, resume, evaluation, and history APIs
│   │   ├── api/schemas/      # Pydantic request and response data models
│   │   └── api/services/     # Extraction, analysis, matching, and scoring
│   └── pyproject.toml
├── frontend/
│   ├── src/components/       # Navigation, inputs, and assessment tables
│   ├── src/pages/            # Landing, account, workspace, and assessment pages
│   ├── src/services/Api.ts   # Typed client for the FastAPI endpoints
│   └── package.json
└── README.md
```

More setup and implementation details: [frontend guide](frontend/README.md)
and [backend guide](Backend/README.md).

## Frontend pages

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Product landing page |
| `/how-it-works` | Public | Assessment process overview |
| `/about` | Public | Product and methodology information |
| `/signin`, `/signup` | Public | Account access and registration |
| `/dashboard` | Signed in | Assessment metrics and recent activity |
| `/assessments/new` | Signed in | Submit a resume and role description for evaluation |
| `/history` | Signed in | Search, page through, and delete saved assessments |
| `/history/{id}` | Signed in | Review a saved assessment and its evidence |

## Requirements

- Python 3.11 or newer and UV
- Node.js and npm
- Groq API key for resume and job-description extraction

Store `GROQ_API_KEY` in `Backend/.env`; do not commit secrets or real candidate
documents.

## Run the backend

```powershell
cd Backend
uv sync
uv run alembic upgrade head
uv run uvicorn app.main:app --reload
```

The API listens on `http://127.0.0.1:8000` by default. Open `/docs` for the
interactive API documentation.

## Run the frontend

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

The frontend defaults to the local backend URL above. Configure
`VITE_API_BASE_URL` in `frontend/.env.local` if the backend is hosted elsewhere.
The backend CORS allowlist must include the frontend origin.

See [frontend setup and API integration](frontend/README.md) for details.

## API endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/` | API welcome and status |
| `GET` | `/health` | Backend health check |
| `POST` | `/auth/signup` | Create an account and start a session |
| `POST` | `/auth/signin` | Sign in and start a session |
| `POST` | `/auth/logout` | End the current session and clear its cookie |
| `GET` | `/auth/me` | Return the signed-in account |
| `POST` | `/resume/upload` | Extract and structure an uploaded PDF or DOCX resume |
| `POST` | `/job-description/analyze` | Extract job requirements from form field `description` |
| `POST` | `/evaluation/analyze` | Evaluate form fields `resume_file` and `job_description`, then save the result |
| `GET` | `/evaluations/history` | Search and paginate the signed-in account's saved assessments |
| `GET` | `/evaluations/history/{record_id}` | Retrieve a saved assessment and its evaluation details |
| `DELETE` | `/evaluations/history/{record_id}` | Delete one of the signed-in account's saved assessments |
| `GET` | `/evaluations/usage` | Return assessment totals and recent activity for the signed-in account |

The frontend's combined evaluation flow calls `/evaluation/analyze` once to
avoid repeating resume and job-description LLM parsing. The standalone parsing
routes are also available for flows that need separate structured previews.
Account, resume, job-description, evaluation, history, and usage operations
require a valid session where applicable. Signup and signin set an HttpOnly
session cookie; saved evaluations are associated with the signed-in account.

## Evaluation and responsible use

The evaluation response includes an overall score, recommendation, skill
coverage, eligibility checks, and supporting evidence. Treat it as decision
support rather than an automated hiring decision. Verify the evidence and
apply consistent, job-related criteria. Resumes contain personal information;
saved evaluation records are retained in the configured database until deleted.
Set appropriate access, retention, and privacy controls before production use.
