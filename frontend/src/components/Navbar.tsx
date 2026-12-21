
import { FileSearch } from "lucide-react";

const Navbar = () => {
  return (
    <nav className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <div className="flex items-center gap-2">
          <FileSearch className="h-7 w-7 text-indigo-600" />
          <h1 className="text-xl font-bold">
            ResumeMatch <span className="text-indigo-600">AI</span>
          </h1>
        </div>

        <span className="text-sm text-slate-500">
          AI-powered Resume Evaluation
        </span>
      </div>
    </nav>
  );
};

export default Navbar;
