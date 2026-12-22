import { useRef, useState } from "react";
import { FileCheck2, FileText, Upload, X } from "lucide-react";

interface ResumeUploadProps {
  resume: File | null;
  onResumeChange: (file: File | null) => void;
  disabled?: boolean;
}

const ResumeUpload = ({ resume, onResumeChange, disabled = false }: ResumeUploadProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const acceptFile = (file?: File) => {
    if (!file || disabled) return;

    const extension = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
    if (![".pdf", ".docx"].includes(extension)) {
      setFileError("Choose a PDF or DOCX file to continue.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setFileError("This file is larger than 10 MB. Choose a smaller resume.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setFileError(null);
    onResumeChange(file);
  };

  return (
    <div className="form-field">
      <div className="field-heading">
        <span className="step-number">01</span>
        <div>
          <h3>Upload a resume</h3>
          <p>Start with the candidate’s latest resume.</p>
        </div>
      </div>

      {resume ? (
        <div className="file-selected">
          <span className="file-icon"><FileText size={20} /></span>
          <span className="file-details">
            <strong>{resume.name}</strong>
            <small>{(resume.size / 1024).toFixed(1)} KB · Ready to analyze</small>
          </span>
          <button
            type="button"
            className="icon-button"
            disabled={disabled}
            onClick={() => {
              onResumeChange(null);
              setFileError(null);
              if (inputRef.current) inputRef.current.value = "";
            }}
            aria-label="Remove resume"
          >
            <X size={17} />
          </button>
        </div>
      ) : (
        <div
          className={`upload-zone${isDragging ? " dragging" : ""}${disabled ? " disabled" : ""}`}
          onDragOver={(event) => {
            event.preventDefault();
            if (!disabled) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            acceptFile(event.dataTransfer.files[0]);
          }}
        >
          <span className="upload-icon"><Upload size={19} /></span>
          <div className="upload-copy">
            <strong>
              <button
                type="button"
                className="text-button"
                disabled={disabled}
                onClick={() => inputRef.current?.click()}
              >
                Click to upload
              </button>{" "}
              <span>or drag and drop</span>
            </strong>
            <small>PDF or DOCX · Max file size 10 MB</small>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.docx"
            disabled={disabled}
            onChange={(event) => acceptFile(event.target.files?.[0])}
            className="visually-hidden"
            aria-label="Upload resume PDF or DOCX"
          />
        </div>
      )}
      {fileError && <p className="field-error" role="alert">{fileError}</p>}
      <p className="field-footnote"><FileCheck2 size={11} /> Upload only resumes you’re authorized to review.</p>
    </div>
  );
};

export default ResumeUpload;
