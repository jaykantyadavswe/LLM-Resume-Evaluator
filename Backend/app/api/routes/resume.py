from fastapi import APIRouter, UploadFile, File, HTTPException
from app.api.services.file_extractor import extract_text
from app.api.services.resume_analyzer import analyze_resume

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
        print("\n========== EXTRACTED RESUME ==========")
        print(resume_data.model_dump_json(indent=2))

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