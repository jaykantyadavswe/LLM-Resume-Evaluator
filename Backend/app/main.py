from fastapi import FastAPI
from fastapi import HTTPException, status
from app.api.routes.resume import router as resume_router
from app.api.routes.job_description import (router as job_description_router)
from app.api.routes.evaluation import (router as evaluation_router)
from app.api.routes.auth import router as auth_router
from app.api.routes.history import router as history_router
from app.core.settings import settings
from app.db.session import engine
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from app.db.base import Base



app = FastAPI(
    title="LLM Resume evaluator",
    description="AI-powered resume evaluation and job matching system",
    version="1.0.0"
)

app.include_router(resume_router)
app.include_router(job_description_router)
app.include_router(evaluation_router)
app.include_router(auth_router)
app.include_router(history_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def initialize_database() -> None:
    Base.metadata.create_all(bind=engine)

@app.get("/")
async def root():
    return {
        "message": "Welcome to LLM Resume Evaluator API",
        "status": "running"
    }

@app.get("/health")
async def health_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
    except SQLAlchemyError as error:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database is unavailable.",
        ) from error

    return {
        "status": "healthy"
    }