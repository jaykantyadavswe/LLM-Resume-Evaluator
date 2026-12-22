from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from app.api.dependencies.auth import get_current_user, require_trusted_origin
from app.api.services.file_extractor import extract_text
from app.api.services.resume_analyzer import analyze_resume
from app.db.models import User

router = APIRouter(
    prefix="/resume",
    tags=["Resume"]
)

MAX_RESUME_SIZE = 10 * 1024 * 1024



@router.post(
    "/upload",
    dependencies=[Depends(require_trusted_origin)],
)
async def upload_resume(
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
):
    
    allowed_extensions = {".pdf", ".docx"}

    filename = file.filename or ""

    extension = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""

    if extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are allowed"
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty"
        )

    if len(content) > MAX_RESUME_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Uploaded resume exceeds the 10 MB size limit."
        )

    # Step 1: Extract text
    try:
        extracted_text = extract_text(content, extension)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    # Step 2: Analyze resume using Groq
    try: 
        resume_data = analyze_resume(extracted_text)

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error)
        )

    # Step 3: Return structured resume data
    return {
        "filename": filename,
        "file_size": len(content),
        "extracted_characters": len(extracted_text),
        "extracted_text": extracted_text,
        "resume_data": resume_data.model_dump(mode="json"),
        "status": "Resume processed successfully"
    }