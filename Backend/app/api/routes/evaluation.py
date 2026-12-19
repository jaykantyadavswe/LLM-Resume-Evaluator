from fastapi import APIRouter, UploadFile, File, Form, HTTPException

from app.api.services.file_extractor import extract_text
from app.api.services.resume_analyzer import analyze_resume
from app.api.services.job_description_analyzer import analyze_job_description
from app.api.services.evaluation_service import evaluate_candidate

router = APIRouter(
    prefix="/evaluation",
    tags=["Candidate Evaluation"]
)


@router.post("/analyze")
async def analyze_candidate(
    resume_file: UploadFile = File(...),
    job_description: str = Form(...)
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

        return {
            "filename": filename,
            "evaluation": evaluation.model_dump(mode="json"),
            "status": "Candidate evaluation completed successfully"
        }

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error)
        )