from io import BytesIO

import pymupdf
from docx import Document

def extract_text(file_bytes: bytes, extension: str) -> str:
    """
     Extract readable text from PDF or DOCX files.

    Args:
        file_bytes: Uploaded document content.
        extension: Document extension (.pdf or .docx).

    Returns:
        Extracted document text.
    """

    extension = extension.lower()

    if extension == ".pdf":
        text = extract_pdf_text(file_bytes)

    elif extension == ".docx":
        text = extract_docx_text(file_bytes)

    else:
        raise ValueError("Unsupported file formate")

    if not text.strip():
        raise ValueError(
            "No readable text found in the document"
        )

    return text

def extract_pdf_text(file_bytes: bytes) -> str:
    """
    Extract text from all PDF pages.
    """

    with pymupdf.open(
        stream=file_bytes,
        filetype="pdf"
    ) as document:
        pages = []

        for page in document:
            page_text = page.get_text("text")
            pages.append(page_text)

    return "\n".join(pages)

def extract_docx_text(file_bytes: bytes) -> str:
    """Extract paragraphs and tables from DOCX."""

    document = Document(BytesIO(file_bytes))

    content = []

    for paragraph in document.paragraphs:
        if paragraph.text.strip():
            content.append(paragraph.text)

    for table in document.tables:
        for row in table.rows:
            row_text = [
                cell.text.strip()
                for cell in row.cells
            ]

            content.append(" | ".join(row_text))

    return "\n".join(content)