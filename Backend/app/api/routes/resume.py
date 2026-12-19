from fastapi import APIRouter, UploadFile, File, HTTPException
from app.services.file_extractor import extract_text
router = APIRouter(
    prefix="/resume",
    tags=["Resume"]
)



@router.post("/upload")

async def upload_resume(file: UploadFile = File(...)):
    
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

    return {
        "filename": filename,
        "content_type": file.content_type,
        "file_size": len(content),
        "status": "uploaded successfully"
    }