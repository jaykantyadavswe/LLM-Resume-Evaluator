from fastapi import FastAPI
from Projects.LLM_RESUME_Evaluator.Backend.app.api.routes.resume import router as resume_router


app = FastAPI(
    title="LLM Resume evaluator",
    description="AI-powered resume evaluation and job matching system",
    version="1.0.0"
)

app.include_router(resume_router)


@app.get("/")
async def root():
    return {
        "message": "Welcome to LLM Resume Evaluator API",
        "status": "running"
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy"
    }