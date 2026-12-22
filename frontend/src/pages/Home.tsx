import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  FileCheck2,
  FileText,
  Info,
  LoaderCircle,
  LockKeyhole,
  RefreshCw,
  Scale,
  Sparkles,
  Target,
  TriangleAlert,
} from "lucide-react";
import ResumeUpload from "../components/ResumeUpload";
import JobDescriptionInput from "../components/JobDescriptionInput";
import { ApiError, analyzeCandidate, getApiHealth } from "../services/Api";
import { useAuth } from "../auth/useAuth";
import type {
  EvaluationResponse,
  ScoreBreakdown,
} from "../types/index";

type ApiStatus = "checking" | "online" | "offline";

const Home = () => {
  const { refreshAccount } = useAuth();
  const [apiStatus, setApiStatus] = useState<ApiStatus>("checking");
  const [resume, setResume] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EvaluationResponse | null>(null);

  const refreshApiStatus = useCallback(async () => {
    setApiStatus("checking");
    try {
      const health = await getApiHealth();
      setApiStatus(health.status === "healthy" ? "online" : "offline");
    } catch {
      setApiStatus("offline");
    }
  }, []);

  useEffect(() => {
    let active = true;

    getApiHealth()
      .then(({ status }) => {
        if (active) setApiStatus(status === "healthy" ? "online" : "offline");
      })
      .catch(() => {
        if (active) setApiStatus("offline");
      });

    return () => {
      active = false;
    };
  }, []);

  const handleResumeChange = (file: File | null) => {
    setResume(file);
    setResult(null);
    setError(null);
  };

  const handleJobDescriptionChange = (value: string) => {
    setJobDescription(value);
    setResult(null);
    setError(null);
  };

  const handleEvaluation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!resume || !jobDescription.trim() || apiStatus !== "online") return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await analyzeCandidate(resume, jobDescription);
      setResult(response);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Your session expired. Sign in again to continue.");
        await refreshAccount();
        return;
      }
      setError(err instanceof Error ? err.message : "The evaluation could not be completed.");
      void refreshApiStatus();
    } finally {
      setLoading(false);
    }
  };

  const completedSteps = Number(Boolean(resume)) + Number(Boolean(jobDescription.trim()));

  return (
    <div className="app-page new-assessment-page" id="top">
      <section className="assessment-hero">
        <div className="assessment-hero-copy">
          <h1>Evaluate resumes against <span>role requirements.</span></h1>
          <p>Compare skills, experience, and education with the job description in one structured review.</p>
          <div className="hero-features">
            <span><Sparkles size={15} /> Skill matching</span>
            <span><Scale size={15} /> Eligibility review</span>
            <span><FileCheck2 size={15} /> Evidence details</span>
          </div>
        </div>
        <div className="assessment-hero-art" aria-hidden="true">
          <div className="hero-art-orbit" />
          <div className="hero-person">
            <span className="hero-head" />
            <span className="hero-hair" />
            <span className="hero-shirt" />
            <span className="hero-arm" />
          </div>
          <div className="hero-laptop"><span /></div>
          <div className="hero-art-doc resume-doc">
            <span className="hero-doc-avatar"><BadgeCheck size={12} /></span>
            <i /><i /><i />
            <span className="hero-doc-plus">+</span>
          </div>
          <div className="hero-art-doc role-doc"><Scale size={14} /><i /><i /><i /></div>
          <div className="hero-art-connector"><ArrowRight size={17} /></div>
          <div className="hero-art-result"><BadgeCheck size={23} /><span>Get Your<br />Match Score</span></div>
        </div>
        <div className="hero-api">
          <div className={`connection-status ${apiStatus}`} role="status" aria-live="polite">
            <span className="connection-dot" />
            {apiStatus === "checking" ? "Connecting to API" : apiStatus === "online" ? "API connected" : "API unavailable"}
          </div>
          {apiStatus === "offline" && (
            <button type="button" className="connection-retry" onClick={() => void refreshApiStatus()}>
              <RefreshCw size={13} /> Retry
            </button>
          )}
        </div>
      </section>

      <div className="assessment-workspace" id="new-analysis">
        <form className="assessment-card assessment-form" onSubmit={handleEvaluation}>
            <div className="assessment-card-header">
              <div>
                <h2>Start an evaluation</h2>
                <p>Upload a resume and add the role description.</p>
              </div>
              <div className="step-count" aria-label={`${completedSteps} of 2 inputs complete`}>
                <span className="step-count-dots">
                  <i className={resume ? "complete" : ""} />
                  <i className={jobDescription.trim() ? "complete" : ""} />
                </span>
                {completedSteps}/2 ready
              </div>
            </div>

            <div className="assessment-fields">
              <ResumeUpload resume={resume} onResumeChange={handleResumeChange} disabled={loading} />
              <JobDescriptionInput
                value={jobDescription}
                onChange={handleJobDescriptionChange}
                disabled={loading}
              />
            </div>

            {error && (
              <div className="error-banner" role="alert">
                <TriangleAlert size={17} />
                <div><strong>Assessment failed</strong><p>{error}</p></div>
              </div>
            )}

            <div className="assessment-card-footer">
              <div className="candidate-data-note">
                <LockKeyhole size={14} />
                <span>Only submit candidate information you’re authorized to process.</span>
              </div>
              <button
                type="submit"
                className="evaluate-button"
                disabled={!resume || !jobDescription.trim() || loading || apiStatus !== "online"}
              >
                {loading ? (
                  <><LoaderCircle className="spin" size={16} /> Evaluating…</>
                ) : (
                  <>Run assessment <ArrowRight size={16} /></>
                )}
              </button>
            </div>
            {apiStatus === "offline" && (
              <div className="api-notice">
                <Info size={15} />
                <span>Connect the evaluation API to run an assessment. Check that the backend is running, then retry.</span>
              </div>
            )}
          </form>

        <section className="insights-stage" id="criteria">
          {result ? (
            <EvaluationResults response={result} />
          ) : (
            <EmptyInsights
              completedSteps={completedSteps}
              loading={loading}
              resumeReady={Boolean(resume)}
              roleReady={Boolean(jobDescription.trim())}
            />
          )}
        </section>
      </div>

      <footer className="page-footer" id="about">
        <span>ResumeMatch AI <i>·</i> Candidate assessment</span>
        <span>AI-generated assessments may be incomplete. Review source evidence before making hiring decisions.</span>
      </footer>
    </div>
  );
};

function EmptyInsights({
  completedSteps,
  loading,
  resumeReady,
  roleReady,
}: {
  completedSteps: number;
  loading: boolean;
  resumeReady: boolean;
  roleReady: boolean;
}) {
  return (
    <div className="insights-empty" aria-live="polite">
      <div className="insights-empty-heading">
        <span className="insights-empty-icon"><Target size={18} /></span>
        <div><h2>{loading ? "Analyzing candidate" : "Candidate insights"}</h2><p>{loading ? "This can take a short moment." : "Your assessment results will appear here."}</p></div>
      </div>
      {loading ? (
        <div className="insights-processing"><LoaderCircle className="spin" size={22} /><strong>Comparing resume evidence with role requirements…</strong></div>
      ) : (
        <>
          <div className="preview-illustration" aria-hidden="true">
            <div className="preview-document"><FileText size={18} /><i /><i /><i /><i /></div>
            <ArrowRight className="preview-arrow" size={21} />
            <div className="preview-document role"><Scale size={18} /><i /><i /><i /><i /></div>
            <span className="preview-check"><BadgeCheck size={19} /></span>
          </div>
          <p className="insights-description">Add both inputs to see a structured, evidence-based comparison. We won’t show sample scores or recommendations.</p>
          <div className="insights-checklist">
            <div className={resumeReady ? "ready" : ""}><span>{resumeReady ? <Check size={12} /> : "1"}</span><div><strong>Resume</strong><small>{resumeReady ? "Added and ready" : "PDF or DOCX file"}</small></div></div>
            <div className={roleReady ? "ready" : ""}><span>{roleReady ? <Check size={12} /> : "2"}</span><div><strong>Job description</strong><small>{roleReady ? "Added and ready" : "Role requirements and skills"}</small></div></div>
          </div>
          <div className="insights-includes">
            <span>YOUR RESULTS INCLUDE</span>
            <p><CheckCircle2 size={14} /> Match score and scoring breakdown</p>
            <p><CheckCircle2 size={14} /> Skill coverage and eligibility review</p>
            <p><CheckCircle2 size={14} /> Resume evidence for matched skills</p>
          </div>
          {completedSteps === 2 && <p className="ready-message"><CheckCircle2 size={14} /> Inputs ready. Run the assessment to see the result.</p>}
        </>
      )}
    </div>
  );
}

function ScoringWeights({ breakdown }: { breakdown?: ScoreBreakdown }) {
  const items = [
    { label: "Skills", weight: breakdown?.skill_weight ?? 60, score: breakdown?.skill_score ?? null },
    { label: "Education", weight: breakdown?.education_weight ?? 20, score: breakdown?.education_score ?? null },
    { label: "Experience", weight: breakdown?.experience_weight ?? 20, score: breakdown?.experience_score ?? null },
  ];

  return (
    <div className="weight-list">
      {items.map((item) => (
        <div className="weight-row" key={item.label}>
          <div className="weight-label"><span>{item.label}</span><strong>{item.weight.toFixed(0)}%</strong></div>
          <div className="weight-track">
            <span
              className={item.score === null ? "weight-fill unverified" : "weight-fill"}
              style={{ width: `${item.weight}%` }}
            />
          </div>
          {breakdown && (
            <span className="weight-score">
              {item.score === null ? "Not verified" : `${item.score.toFixed(0)}% score`}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

export function EvaluationResults({
  response,
  showOpenSavedAssessment = true,
}: {
  response: Pick<EvaluationResponse, "id" | "filename" | "evaluation">;
  showOpenSavedAssessment?: boolean;
}) {
  const result = response.evaluation;
  const score = Math.max(0, Math.min(100, result.overall_score));
  const requiredSkills = result.skill_match;
  const evidence = requiredSkills.skill_evidence.filter((item) => item.matched);
  const alternatives = requiredSkills.matched_alternative_groups;
  const missingRequiredAlternatives = requiredSkills.not_evidenced_required_alternative_groups;
  const missingPreferredAlternatives = requiredSkills.not_evidenced_preferred_alternative_groups;

  return (
    <section className="results-section" aria-live="polite">
      <div className="results-heading">
        <div>
          <div className="eyebrow">ASSESSMENT RESULT</div>
          <h2>{result.job_title || "Candidate assessment"}</h2>
          <p>{result.company ? `${result.company} · ` : ""}{response.filename}</p>
        </div>
        <span className={`result-status ${result.score_status}`}>
          <CheckCircle2 size={14} />
          {result.score_status === "provisional" ? "Provisional score" : "Complete"}
        </span>
        {showOpenSavedAssessment && (
          <Link className="open-history-record" to={`/history/${response.id}`}>
            Open saved assessment <ArrowRight size={14} />
          </Link>
        )}
      </div>

      <div className="result-overview">
        <article className="overall-score-card">
          <div className="overall-score-heading"><span>Overall match</span><Target size={18} /></div>
          <div className="overall-score-value">{result.overall_score.toFixed(1)}<small>%</small></div>
          <div className="overall-score-track"><span style={{ width: `${score}%` }} /></div>
          <div className="overall-score-bottom">
            <strong>{result.recommendation}</strong>
            <span>{result.score_status === "provisional" ? "Some criteria need review" : "All criteria assessed"}</span>
          </div>
          <p className="overall-summary">{result.summary}</p>
        </article>

        <article className="score-breakdown-card">
          <div className="result-card-heading">
            <div><h3>Score breakdown</h3><p>Contribution by evaluation area</p></div>
            <Scale size={17} />
          </div>
          <ScoringWeights breakdown={result.score_breakdown} />
        </article>
      </div>

      <div className="result-details-grid">
        <article className="result-card eligibility-card">
          <div className="result-card-heading">
            <div><h3>Eligibility review</h3><p>Requirements and resume details</p></div>
            <FileCheck2 size={17} />
          </div>
          <EligibilityRow
            title="Education"
            matched={result.eligibility.education.matched}
            explanation={result.eligibility.education.explanation}
            candidate={result.eligibility.education.candidate_qualification.join(" · ") || "Not identified"}
            requirement={result.eligibility.education.required_qualification.join(" · ") || "Not specified"}
          />
          <EligibilityRow
            title="Experience"
            matched={result.eligibility.experience.matched}
            explanation={result.eligibility.experience.explanation}
            candidate={result.eligibility.experience.candidate_experience.join(" · ") || "Not identified"}
            requirement={result.eligibility.experience.required_experience || "Not specified"}
          />
          {result.eligibility.experience.total_experience_months !== null && (
            <div className="experience-total">
              <span>Experience identified in resume</span>
              <strong>{formatExperience(result.eligibility.experience.total_experience_months)}</strong>
            </div>
          )}
        </article>

        <article className="result-card skill-results-card">
          <div className="result-card-heading">
            <div><h3>Skills match</h3><p>Coverage based on extracted evidence</p></div>
            <span className="skill-score">{formatPercentage(requiredSkills.skill_match_score)}</span>
          </div>
          <div className="coverage-row">
            <CoverageGroup title="Required · matched" items={requiredSkills.matched_required_skills} tone="positive" />
            <CoverageGroup title="Required · not evidenced" items={requiredSkills.not_evidenced_required_skills} tone="negative" />
            <CoverageGroup title="Preferred · matched" items={requiredSkills.matched_preferred_skills} tone="positive" />
            <CoverageGroup title="Preferred · not evidenced" items={requiredSkills.not_evidenced_preferred_skills} tone="neutral" />
          </div>
          {(alternatives.length > 0 || missingRequiredAlternatives.length > 0 || missingPreferredAlternatives.length > 0) && (
            <div className="alternative-skills">
              <span className="result-label">ALTERNATIVE REQUIREMENTS</span>
              {alternatives.map((group) => (
                <div className="alternative-row" key={group.group_name}>
                  <strong>{group.group_name}</strong>
                  <span>{group.matched_skill || group.alternatives.join(" / ")}</span>
                  <small>{group.priority}</small>
                </div>
              ))}
              {[...missingRequiredAlternatives, ...missingPreferredAlternatives].map((group) => (
                <div className="alternative-row missing" key={group}>
                  <strong>{group}</strong><span>No alternative evidenced</span><small>needs review</small>
                </div>
              ))}
            </div>
          )}
          {result.unverified_criteria.length > 0 && (
            <div className="unverified-list">
              <span className="result-label">UNVERIFIED CRITERIA</span>
              <p>{result.unverified_criteria.join(" · ")}</p>
            </div>
          )}
        </article>
      </div>

      {evidence.length > 0 && (
        <article className="result-card evidence-card">
          <div className="result-card-heading">
            <div><h3>Resume evidence</h3><p>Source details supporting the matched skills</p></div>
            <FileText size={17} />
          </div>
          <div className="evidence-list">
            {evidence.map((item) => (
              <details className="evidence-item" key={item.skill}>
                <summary><strong>{item.skill}</strong><span>{item.evidence.length} source {item.evidence.length === 1 ? "detail" : "details"}</span></summary>
                <div className="evidence-details">
                  {item.evidence.map((record, index) => (
                    <p key={`${item.skill}-${index}`}><span>{record.evidence_source}</span>{record.evidence_details}</p>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </article>
      )}

      <div className="results-disclaimer">
        <Info size={14} />
        <p>This AI-generated assessment is decision support. Verify source evidence and apply your organization’s hiring criteria.</p>
      </div>
    </section>
  );
}

interface EligibilityRowProps {
  title: string;
  matched: boolean | null;
  explanation: string;
  candidate: string;
  requirement: string;
}

function EligibilityRow({ title, matched, explanation, candidate, requirement }: EligibilityRowProps) {
  const label = matched === true ? "Meets requirement" : matched === false ? "Does not meet" : "Needs review";

  return (
    <div className="eligibility-row">
      <div className={`eligibility-mark ${matched === true ? "positive" : matched === false ? "negative" : "unknown"}`}>
        {matched === true ? <Check size={14} /> : <span>–</span>}
      </div>
      <div className="eligibility-copy">
        <div className="eligibility-title"><strong>{title}</strong><span>{label}</span></div>
        <p>{explanation}</p>
        <div className="eligibility-facts">
          <span><small>Candidate</small>{candidate}</span>
          <span><small>Role requirement</small>{requirement}</span>
        </div>
      </div>
    </div>
  );
}

function CoverageGroup({ title, items, tone }: { title: string; items: string[]; tone: "positive" | "negative" | "neutral" }) {
  return (
    <div className="coverage-group">
      <span className="result-label">{title}</span>
      <div className="skill-chips">
        {items.length > 0
          ? items.map((skill) => <span className={`skill-chip ${tone}`} key={skill}>{tone === "positive" && <Check size={11} />}{skill}</span>)
          : <span className="empty-skills">None identified</span>}
      </div>
    </div>
  );
}

function formatPercentage(value: number | null): string {
  return value === null ? "—" : `${value.toFixed(0)}%`;
}

function formatExperience(months: number): string {
  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  if (years === 0) return `${remainingMonths} months`;
  if (remainingMonths === 0) return `${years} ${years === 1 ? "year" : "years"}`;
  return `${years}y ${remainingMonths}m`;
}

export default Home;
