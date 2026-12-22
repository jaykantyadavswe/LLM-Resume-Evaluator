import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Building2,
  Check,
  ClipboardList,
  FileCheck2,
  FileSearch,
  FileText,
  GraduationCap,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
  UsersRound,
} from "lucide-react";
import { useAuth } from "../auth/useAuth";

const reviewChallenges = [
  {
    icon: <ClipboardList size={18} />,
    title: "Keep role criteria in view",
    description:
      "Review required and preferred skills alongside education and experience requirements from the role.",
  },
  {
    icon: <FileSearch size={18} />,
    title: "Make evidence easier to inspect",
    description:
      "See resume details associated with matched skills, plus criteria that were not evidenced or need review.",
  },
  {
    icon: <Scale size={18} />,
    title: "Give scores useful context",
    description:
      "Review the score breakdown and its inputs instead of treating one number as the whole assessment.",
  },
];

const workflow = [
  {
    number: "01",
    title: "Add the job description",
    description: "Provide the role and its requirements for the comparison.",
  },
  {
    number: "02",
    title: "Upload a resume",
    description: "Submit a PDF or DOCX file for structured information extraction.",
  },
  {
    number: "03",
    title: "Review the results",
    description: "Inspect match coverage, eligibility checks, and supporting evidence.",
  },
  {
    number: "04",
    title: "Apply human judgement",
    description: "Verify details and make decisions using your hiring process.",
  },
];

const capabilities = [
  {
    icon: <Target size={18} />,
    title: "Skill coverage",
    description:
      "Separate required, preferred, and alternative skills, with evidence shown for matches.",
  },
  {
    icon: <GraduationCap size={18} />,
    title: "Eligibility review",
    description:
      "See education and experience checks with unverified criteria called out.",
  },
  {
    icon: <FileCheck2 size={18} />,
    title: "Explainable breakdown",
    description:
      "View score components, recommendation, and the factors contributing to a result.",
  },
  {
    icon: <FileText size={18} />,
    title: "Saved assessments",
    description:
      "Return to account history to review past assessment summaries and details.",
  },
];

const audiences = [
  {
    icon: <UsersRound size={18} />,
    title: "Recruiting teams",
    description:
      "Organize candidate evidence around role criteria during resume review.",
  },
  {
    icon: <BriefcaseBusiness size={18} />,
    title: "Hiring managers",
    description:
      "Review skill matches, gaps, and eligibility details in one assessment.",
  },
  {
    icon: <Building2 size={18} />,
    title: "Career and placement teams",
    description:
      "Use role-specific comparisons as a starting point for candidate guidance.",
  },
];

const LandingPage = () => {
  const { status } = useAuth();
  const startPath = status === "authenticated" ? "/assessments/new" : "/signup";

  return (
  <div className="landing-page">
    <section className="landing-hero">
      <div className="landing-hero-copy">
        <div className="hero-eyebrow"><Sparkles size={14} /> AI-ASSISTED HR RESUME MATCHING</div>
        <h1>Review candidate evidence against <span>role requirements.</span></h1>
        <p>
          Compare candidate skills, education, and experience with job
          requirements in one structured review. Built to support HR decisions,
          not make them.
        </p>
        <div className="landing-actions">
          <Link className="landing-primary-cta" to={startPath}>
            Evaluate a resume <ArrowRight size={16} />
          </Link>
          <Link className="landing-secondary-cta" to="/how-it-works">Explore the workflow</Link>
        </div>
        <div className="landing-highlights">
          <span><Sparkles size={15} /> Skill matching</span>
          <span><Scale size={15} /> Eligibility review</span>
          <span><FileCheck2 size={15} /> Evidence details</span>
        </div>
      </div>

      <div className="landing-demo-window" aria-label="Illustrative sample assessment">
        <div className="landing-demo-toolbar">
          <span className="landing-demo-dots"><i /><i /><i /></span>
          <span>SAMPLE ROLE MATCH · BACKEND ENGINEER</span>
          <BadgeCheck size={15} />
        </div>
        <div className="landing-demo-result">
          <div className="landing-score-ring">
            <strong>77.0<small>%</small></strong>
            <span>Overall match</span>
          </div>
          <div className="landing-demo-summary">
            <span className="landing-match-pill"><Check size={12} /> Moderate match</span>
            <h2>Review the match with context.</h2>
            <p>A sample result with score components and supporting skill evidence.</p>
          </div>
        </div>
        <div className="landing-demo-details">
          <div className="landing-demo-breakdown">
            <h3>Score breakdown</h3>
            <DemoScore label="Skills" score={75} weight={60} />
            <DemoScore label="Education" score={80} weight={20} />
            <DemoScore label="Experience" score={80} weight={20} />
          </div>
          <div className="landing-demo-skills">
            <h3>Skills evidence</h3>
            <p><Check size={12} /> Python</p>
            <p><Check size={12} /> FastAPI</p>
            <p><Target size={12} /> Cloud deployment <small>Review</small></p>
          </div>
        </div>
        <div className="landing-demo-note">Illustrative data only · not a real candidate assessment</div>
      </div>
      <div className="landing-orb landing-orb-one" aria-hidden="true" />
      <div className="landing-orb landing-orb-two" aria-hidden="true" />
    </section>

    <section className="landing-section why-section">
      <SectionHeading
        eyebrow="WHY STRUCTURED REVIEW"
        title="Assess candidates against clear, role-specific criteria."
        description="Compare job requirements with resume evidence and identify areas that need closer human review."
      />
      <div className="landing-card-grid three-columns">
        {reviewChallenges.map((item) => (
          <article className="landing-info-card" key={item.title}>
            <span className="landing-info-icon">{item.icon}</span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
    </section>

    <section className="landing-section workflow-section">
      <SectionHeading
        eyebrow="HOW IT WORKS"
        title="A straightforward review workflow."
        description="Start with the role, compare resume information, then review the result with context."
      />
      <div className="landing-workflow">
        {workflow.map((step) => (
          <article className="landing-workflow-step" key={step.number}>
            <span>{step.number}</span>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </article>
        ))}
      </div>
      <Link className="landing-inline-link" to="/how-it-works">
        See the full workflow <ArrowRight size={14} />
      </Link>
    </section>

    <section className="landing-section capability-section">
      <SectionHeading
        eyebrow="WHAT YOU CAN REVIEW"
        title="One view for the parts that matter."
        description="Explore a structured comparison with details that are useful for a careful human review."
      />
      <div className="landing-card-grid four-columns">
        {capabilities.map((item) => (
          <article className="landing-info-card" key={item.title}>
            <span className="landing-info-icon">{item.icon}</span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
    </section>

    <section className="landing-section audience-section">
      <SectionHeading
        eyebrow="WHO IT SUPPORTS"
        title="Built for teams that review candidates."
        description="Use role-specific resume comparisons as one part of your existing recruiting or guidance process."
      />
      <div className="landing-card-grid three-columns">
        {audiences.map((item) => (
          <article className="landing-audience-card" key={item.title}>
            <span className="landing-info-icon">{item.icon}</span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
      <div className="landing-responsible-note">
        <ShieldCheck size={18} />
        <p><strong>Human judgement stays central.</strong> Verify extracted details against the resume and apply consistent, job-related criteria.</p>
        <Link to="/about">Responsible use <ArrowRight size={13} /></Link>
      </div>
    </section>

    <section className="landing-cta-band">
      <div>
        <div className="eyebrow">READY TO START?</div>
        <h2>Bring your role criteria and resume evidence together.</h2>
        <p>Create an account to run an assessment and keep results in your workspace.</p>
      </div>
      <Link className="landing-primary-cta" to={startPath}>
        Get started <ArrowRight size={16} />
      </Link>
    </section>

    <footer className="landing-footer">
      <div className="landing-footer-brand">
        <Link className="app-brand" to="/">
          <span className="app-brand-mark"><GraduationCap size={18} /></span>
          <span>ResumeMatch <b>AI</b></span>
        </Link>
        <p>AI-assisted resume matching for more considered HR workflows.</p>
      </div>
      <div className="landing-footer-links">
        <Link to="/how-it-works">How it works</Link>
        <Link to="/about">About</Link>
      </div>
      <p className="landing-footer-disclaimer">
        AI-generated assessments may be incomplete. Verify source evidence and make hiring decisions using human judgement.
      </p>
    </footer>
  </div>
  );
};

function SectionHeading({ eyebrow, title, description }: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="landing-section-heading">
      <div className="eyebrow">{eyebrow}</div>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

function DemoScore({ label, score, weight }: { label: string; score: number; weight: number }) {
  return (
    <div className="landing-demo-score-row">
      <span>{label} <small>{weight}%</small></span>
      <strong>{score}%</strong>
      <i><b style={{ width: `${score}%` }} /></i>
    </div>
  );
}

export default LandingPage;
