import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Check,
  FileText,
  Scale,
  Sparkles,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: <BriefcaseBusiness size={18} />,
    title: "Add the role requirements",
    description:
      "Paste the job description. The evaluator extracts role details, required skills, preferred skills, and eligibility criteria.",
  },
  {
    number: "02",
    icon: <FileText size={18} />,
    title: "Upload a resume",
    description:
      "Submit a PDF or DOCX resume. Resume content is parsed into experience, education, projects, and skills for review.",
  },
  {
    number: "03",
    icon: <Sparkles size={18} />,
    title: "Review the evidence",
    description:
      "See skill coverage, eligibility checks, source evidence, and a score breakdown. Unverified criteria are called out.",
  },
  {
    number: "04",
    icon: <Scale size={18} />,
    title: "Make the decision yourself",
    description:
      "Use the assessment as a review aid. Check the underlying resume evidence and apply your organization’s criteria.",
  },
];

const HowItWorks = () => (
  <div className="app-page info-page">
    <section className="info-hero">
      <div className="eyebrow">HOW IT WORKS</div>
      <h1>A clearer path from resume to <span>evidence-led review.</span></h1>
      <p>
        Bring a candidate’s resume and the role requirements together in one
        structured view. You stay in control of every hiring decision.
      </p>
      <Link className="primary-link-button" to="/assessments/new">
        Start an assessment <ArrowRight size={15} />
      </Link>
    </section>

    <section className="info-steps" aria-label="Assessment steps">
      {steps.map((step) => (
        <article className="info-step-card" key={step.number}>
          <div className="info-step-top">
            <span className="info-step-number">{step.number}</span>
            <span className="info-step-icon">{step.icon}</span>
          </div>
          <h2>{step.title}</h2>
          <p>{step.description}</p>
        </article>
      ))}
    </section>

    <section className="surface-card demo-card">
      <div className="demo-heading">
        <div>
          <div className="eyebrow">SAMPLE ONLY</div>
          <h2>What an assessment can show</h2>
          <p>Illustrative values for a fictional role — not a saved candidate record.</p>
        </div>
        <span className="demo-badge"><BadgeCheck size={14} /> Demo evaluation</span>
      </div>

      <div className="demo-evaluation">
        <article className="demo-score">
          <span>Overall match</span>
          <strong>77.0<small>%</small></strong>
          <span className="demo-recommendation">Moderate Match</span>
        </article>
        <article className="demo-breakdown">
          <h3>Score breakdown</h3>
          <div className="demo-score-row">
            <span>Skills <small>60% weight</small></span><strong>75%</strong>
            <i><b style={{ width: "75%" }} /></i>
          </div>
          <div className="demo-score-row">
            <span>Education <small>20% weight</small></span><strong>80%</strong>
            <i><b style={{ width: "80%" }} /></i>
          </div>
          <div className="demo-score-row">
            <span>Experience <small>20% weight</small></span><strong>80%</strong>
            <i><b style={{ width: "80%" }} /></i>
          </div>
        </article>
        <article className="demo-skills">
          <h3>Skills evidence</h3>
          <p><Check size={13} /> Python <span>Found in project details</span></p>
          <p><Check size={13} /> FastAPI <span>Found in experience</span></p>
          <p className="demo-skill-missing">Needs review <span>Cloud deployment experience</span></p>
        </article>
      </div>
      <p className="demo-disclaimer">
        Sample figures are fictional and demonstrate the result layout only.
        Real scores depend on the resume and job description provided.
      </p>
    </section>
  </div>
);

export default HowItWorks;
