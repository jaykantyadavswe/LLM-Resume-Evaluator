
import { useState } from "react";
import ResumeUpload from "../components/ResumeUpload";
import JobDescriptionInput from "../components/JobDescriptionInput";
import { analyzeCandidate } from "../services/Api";
import type { OverallEvaluation } from "../types/index";

const Home = () => {
  const [resume, setResume] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<OverallEvaluation | null>(null);

  const handleEvaluation = async () => {
    if (!resume || !jobDescription.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await analyzeCandidate(
        resume,
        jobDescription
      );

      setResult(response.evaluation);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-3xl">
      <div className="mb-10 text-center">
        <span className="mb-4 inline-block rounded-full bg-indigo-100 px-4 py-2 text-sm font-medium text-indigo-700">
          Intelligent Career Assessment
        </span>

        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Find out how well your resume
          <span className="text-indigo-600"> matches the job.</span>
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-slate-500">
          Upload your resume and provide a job description
          to receive an explainable evaluation.
        </p>
      </div>

      <div className="space-y-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <ResumeUpload
          resume={resume}
          onResumeChange={setResume}
        />

        <JobDescriptionInput
          value={jobDescription}
          onChange={setJobDescription}
        />

        <button
          type="button"
          onClick={handleEvaluation}
          disabled={
            !resume ||
            !jobDescription.trim() ||
            loading
          }
          className="w-full rounded-xl bg-indigo-600 px-5 py-3.5 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {loading ? "Evaluating Resume..." : "Evaluate Resume"}
        </button>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}
      </div>

      {result && <EvaluationResults result={result} />}
    </section>
  );
};

interface EvaluationResultsProps {
  result: OverallEvaluation;
}

function EvaluationResults({
  result,
}: EvaluationResultsProps) {
  return (
    <section className="mt-10 space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-medium text-slate-500">
          Overall Evaluation Score
        </p>

        <h2 className="mt-2 text-5xl font-bold text-indigo-600">
          {result.overall_score.toFixed(2)}%
        </h2>

        <p className="mt-3 font-semibold">
          {result.recommendation}
        </p>

        <p className="mt-3 text-sm text-slate-600">
          {result.summary}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border bg-white p-5">
          <h3 className="font-semibold">Education Eligibility</h3>
          <p className="mt-2 text-sm">
            {formatStatus(result.eligibility.education.matched)}
          </p>
          <p className="mt-2 text-sm text-slate-500">
            {result.eligibility.education.explanation}
          </p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <h3 className="font-semibold">Experience Eligibility</h3>
          <p className="mt-2 text-sm">
            {formatStatus(result.eligibility.experience.matched)}
          </p>
          <p className="mt-2 text-sm text-slate-500">
            {result.eligibility.experience.explanation}
          </p>
        </div>
      </div>

      <div className="rounded-xl border bg-white p-5">
        <h3 className="font-semibold">Skill Matching</h3>

        <p className="mt-3 text-sm text-slate-600">
          Required coverage:{" "}
          {formatPercentage(
            result.skill_match.required_coverage
          )}
        </p>

        <p className="mt-2 text-sm text-slate-600">
          Preferred coverage:{" "}
          {formatPercentage(
            result.skill_match.preferred_coverage
          )}
        </p>

        <h4 className="mt-5 font-medium text-green-700">
          Matched required skills
        </h4>

        <p className="mt-2 text-sm text-slate-600">
          {result.skill_match.matched_required_skills.join(", ") || "None"}
        </p>

        <h4 className="mt-4 font-medium text-red-700">
          Required skills not evidenced
        </h4>

        <p className="mt-2 text-sm text-slate-600">
          {result.skill_match.not_evidenced_required_skills.join(", ") || "None"}
        </p>
      </div>
    </section>
  );
}

function formatStatus(status: boolean | null): string {
  if (status === true) return "Requirement satisfied";
  if (status === false) return "Requirement not satisfied";
  return "Unable to verify";
}

function formatPercentage(value: number | null): string {
  return value === null ? "Not available" : `${value.toFixed(2)}%`;
}

export default Home;
