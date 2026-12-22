# Resume Evaluator Frontend

React, TypeScript, and Vite frontend for the FastAPI resume-evaluation service.

## Pages and interface

The interface uses a responsive navy-and-teal design across public pages,
account forms, the workspace dashboard, assessment workflow, and saved results.
Navigation adapts to mobile and desktop layouts.

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Product landing page |
| `/how-it-works` | Public | Assessment process overview |
| `/about` | Public | Product and methodology information |
| `/signin`, `/signup` | Public | Sign in or create an account |
| `/dashboard` | Signed in | Assessment metrics and recent activity |
| `/assessments/new` | Signed in | Evaluate a resume against a role description |
| `/history` | Signed in | Search, paginate, open, or delete saved assessments |
| `/history/:id` | Signed in | Review a saved assessment and its evidence |

The dashboard links to recent assessments and a new evaluation. The account
menu provides access to assessment history and sign-out.

## Run locally

Start the backend from `Backend`:

```powershell
uv sync
uv run uvicorn app.main:app --reload
```

Start the frontend from `frontend`:

```powershell
npm install
npm run dev
```

The frontend uses the same loopback hostname as the browser for its default API
base URL. When both hosts are local aliases (`localhost` and `127.0.0.1`), the
client aligns them so the browser sends the session cookie consistently. To use
a different backend address, set `VITE_API_BASE_URL` in a local `.env.local` file:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000
```

The backend must allow the frontend's origin in its CORS configuration. The
development backend currently allows `localhost:5173` and `127.0.0.1:5173`.

## Backend API integration

The API client in `src/services/Api.ts` provides typed methods for:

| Method | Backend endpoint | Purpose |
| --- | --- | --- |
| `getApiHealth()` | `GET /health` | Reports backend availability in the workspace header |
| `signUp()` | `POST /auth/signup` | Creates an account and starts a session |
| `signIn()` | `POST /auth/signin` | Signs in and starts a session |
| `signOut()` | `POST /auth/logout` | Ends the current session |
| `getCurrentAccount()` | `GET /auth/me` | Loads the signed-in account |
| `uploadResume(file)` | `POST /resume/upload` | Extracts and structures a resume |
| `analyzeJobDescription(description)` | `POST /job-description/analyze` | Extracts structured role requirements |
| `analyzeCandidate(file, description)` | `POST /evaluation/analyze` | Runs the complete evaluation and returns its score and evidence |
| `getEvaluationHistory(options)` | `GET /evaluations/history` | Searches and paginates saved assessments |
| `getEvaluationDetail(id)` | `GET /evaluations/history/{id}` | Loads one saved assessment |
| `deleteEvaluation(id)` | `DELETE /evaluations/history/{id}` | Deletes one saved assessment |
| `getUsageSummary()` | `GET /evaluations/usage` | Loads dashboard totals and recent activity |

The current evaluation form uses `/evaluation/analyze`, which accepts the
resume and job description together. Calling the standalone parsing endpoints
before it would repeat the resume and job-description analysis, so those API
methods are available for workflows that need separate previews.

FastAPI validation errors are surfaced to the user from the response `detail`
field. The combined analysis endpoint requires a PDF or DOCX resume and a
non-empty job description.

The API client includes session cookies with requests. Account, assessment,
history, and usage routes require a valid session; the backend scopes saved
records to the signed-in account. Protected pages wait for the account check,
redirect signed-out users to sign-in, and show a retry option if the account
service is unavailable.

## Checks

```powershell
npm run build
npm run lint
```
