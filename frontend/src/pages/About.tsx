import { Link } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  FileCheck2,
  HeartHandshake,
  Scale,
  ShieldCheck,
} from "lucide-react";

const principles = [
  {
    icon: <Eye size={19} />,
    title: "Show the supporting evidence",
    description:
      "Make it easier to inspect which resume details support a skill match and which criteria still need human review.",
  },
  {
    icon: <Scale size={19} />,
    title: "Keep the role criteria visible",
    description:
      "Compare candidate information with the requirements in the job description, rather than relying on a score alone.",
  },
  {
    icon: <HeartHandshake size={19} />,
    title: "Keep people in control",
    description:
      "Use AI-generated results as decision support. Review the source material and make hiring decisions with human judgement.",
  },
];

const About = () => (
  <div className="app-page info-page">
    <section className="info-hero about-hero">
      <div className="eyebrow">ABOUT RESUMEMATCH AI</div>
      <h1>Candidate reviews with more <span>context.</span></h1>
      <p>
        ResumeMatch AI helps organize resume information alongside job
        requirements, so reviewers can understand matches, gaps, and what needs
        a closer look.
      </p>
      <Link className="primary-link-button" to="/assessments/new">
        Try an assessment <ArrowRight size={15} />
      </Link>
    </section>

    <section className="about-principles" aria-label="Product principles">
      {principles.map((principle) => (
        <article className="about-principle-card" key={principle.title}>
          <span className="about-principle-icon">{principle.icon}</span>
          <h2>{principle.title}</h2>
          <p>{principle.description}</p>
        </article>
      ))}
    </section>

    <section className="about-note">
      <div className="about-note-icon"><ShieldCheck size={19} /></div>
      <div>
        <div className="eyebrow">RESPONSIBLE USE</div>
        <h2>Designed to inform review, not automate hiring.</h2>
        <p>
          Resume content can be incomplete or misinterpreted. Verify extracted
          details against the original document, use consistent job-related
          criteria, and follow your organization’s privacy and retention
          policies.
        </p>
      </div>
      <FileCheck2 className="about-note-art" size={76} aria-hidden="true" />
    </section>

    <p className="about-demo-note">
      Product examples and sample assessment values are illustrative only.
    </p>
  </div>
);

export default About;
