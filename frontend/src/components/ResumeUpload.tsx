
import { UploadCloud, FileText, X } from "lucide-react";

interface ResumeUploadProps {
  resume: File | null;
  onResumeChange: (file: File | null) => void;
}

const ResumeUpload = ({
  resume,
  onResumeChange,
}: ResumeUploadProps) => {
  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedExtensions = [".pdf", ".docx"];
    const extension = file.name.toLowerCase().slice(file.name.lastIndexOf("."));

    if (!allowedExtensions.includes(extension)) {
      alert("Please upload a PDF or DOCX file.");
      event.target.value = "";
      return;
    }

    onResumeChange(file);
  };

  return (
    <div>
      <h2 className="mb-3 text-lg font-semibold">
        1. Upload your resume
      </h2>

      {resume ? (
        <div className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50 p-4">
          <div className="flex items-center gap-3">
            <FileText className="text-indigo-600" />

            <div>
              <p className="font-medium">{resume.name}</p>
              <p className="text-xs text-slate-500">
                {(resume.size / 1024).toFixed(1)} KB
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onResumeChange(null)}
            aria-label="Remove resume"
            className="rounded-lg p-2 hover:bg-indigo-100"
          >
            <X size={18} />
          </button>
        </div>
      ) : (
        <label className="flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-slate-300 p-8 text-center hover:border-indigo-500 hover:bg-indigo-50/50">
          <UploadCloud className="mb-3 h-10 w-10 text-indigo-600" />

          <span className="font-medium">
            Click to upload your resume
          </span>

          <span className="mt-2 text-sm text-slate-500">
            PDF or DOCX format
          </span>

          <input
            type="file"
            accept=".pdf,.docx"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      )}
    </div>
  );
};

export default ResumeUpload;
