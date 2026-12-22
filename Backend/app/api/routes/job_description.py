from fastapi import APIRouter, Form, HTTPException, Depends
from app.api.dependencies.auth import get_current_user, require_trusted_origin
from app.db.models import User

from app.api.services.job_description_analyzer import (
    analyze_job_description
)

router = APIRouter(
    prefix="/job-description",
    tags=["Job Description"]
)


@router.post(
    "/analyze",
    dependencies=[Depends(require_trusted_origin)],
)
async def analyze_job(
    description: str = Form(...),
    user: User = Depends(get_current_user),
):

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