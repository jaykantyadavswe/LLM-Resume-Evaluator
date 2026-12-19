from fastapi import APIRouter, Form, HTTPException

from app.api.services.job_description_analyzer import (
    analyze_job_description
)

router = APIRouter(
    prefix="/job-description",
    tags=["Job Description"]
)


@router.post("/analyze")
async def analyze_job(description: str = Form(...)):

    if not description.strip():
        raise HTTPException(
            status_code=400,
            detail="Job description cannot be empty."
        )

    try:
        job_data = analyze_job_description(description)

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error)
        )

    return {
        "job_description": job_data.model_dump(mode="json"),
        "status": "Job description analyzed successfully"
    }