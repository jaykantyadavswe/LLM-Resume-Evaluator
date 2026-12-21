from fastapi import FastAPI
from app.api.routes.resume import router as resume_router
from app.api.routes.job_description import (router as job_description_router)
from app.api.routes.evaluation import (router as evaluation_router)
from fastapi.middleware.cors import CORSMiddleware



app = FastAPI(
    title="LLM Resume evaluator",
    description="AI-powered resume evaluation and job matching system",
    version="1.0.0"
)

app.include_router(resume_router)
app.include_router(job_description_router)
app.include_router(evaluation_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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