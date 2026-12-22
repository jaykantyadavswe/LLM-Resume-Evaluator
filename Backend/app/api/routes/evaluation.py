from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from app.api.dependencies.auth import get_current_user, require_trusted_origin
from app.api.services.file_extractor import extract_text
from app.api.services.resume_analyzer import analyze_resume
from app.api.services.job_description_analyzer import analyze_job_description
from app.api.services.evaluation_service import evaluate_candidate
from app.api.schemas.history import EvaluationCreatedResponse
from app.db.models import EvaluationRecord, User
from app.db.session import get_db

router = APIRouter(
    prefix="/evaluation",
    tags=["Candidate Evaluation"]
)

MAX_RESUME_SIZE = 10 * 1024 * 1024


@router.post(
    "/analyze",
    response_model=EvaluationCreatedResponse,
    dependencies=[Depends(require_trusted_origin)],
)
async def analyze_candidate(
    resume_file: UploadFile = File(...),
    job_description: str = Form(...),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    # Validate resume file
    filename = resume_file.filename or ""

    extension = (
        "." + filename.rsplit(".", 1)[-1].lower()
        if "." in filename else ""
    )

    if extension not in {".pdf", ".docx"}:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are supported."
        )

    # Validate job description
    if not job_description.strip():
        raise HTTPException(
            status_code=400,
            detail="Job description cannot be empty."
        )

    # Read resume
    content = await resume_file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded resume is empty."
        )

    if len(content) > MAX_RESUME_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Uploaded resume exceeds the 10 MB size limit."
        )

    try:
        # Step 1: Extract resume text
        resume_text = extract_text(content, extension)

        # Step 2: Analyze resume
        resume_data = analyze_resume(resume_text)

        # Step 3: Analyze job description
        job_data = analyze_job_description(job_description)

        # Step 4: Evaluate candidate
        evaluation = evaluate_candidate(
            resume_data,
            job_data
        )

        evaluation_data = evaluation.model_dump(mode="json")
        record = EvaluationRecord(
            user_id=user.id,
            filename=filename,
            job_title=evaluation.job_title,
            company=evaluation.company,
            overall_score=evaluation.overall_score,
            recommendation=evaluation.recommendation,
            score_status=evaluation.score_status,
            evaluation_data=evaluation_data,
        )
        db.add(record)
        db.commit()
        db.refresh(record)

        return EvaluationCreatedResponse(
            id=record.id,
            filename=record.filename,
            evaluation=evaluation,
            status="Candidate evaluation completed successfully",
            created_at=record.created_at,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error)
        )
    except SQLAlchemyError as error:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="The evaluation could not be saved.",
        ) from error