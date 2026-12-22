import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  FileCheck2,
  FileText,
  GraduationCap,
  LoaderCircle,
  Scale,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { useAuth } from "../auth/useAuth";

interface AuthPageProps {
  mode: "signin" | "signup";
}

const AuthPage = ({ mode }: AuthPageProps) => {
  const isSignup = mode === "signup";
  const { signIn, signUp, status } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const destination = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (isSignup && password !== passwordConfirmation) {
      setError("Your passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      if (isSignup) await signUp(fullName, email, password);
      else await signIn(email, password);
      navigate(destination?.startsWith("/") ? destination : "/dashboard", { replace: true });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "We couldn’t complete that request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <header className="public-header">
        <Link className="app-brand" to="/signin" aria-label="ResumeMatch AI">
          <span className="app-brand-mark"><GraduationCap size={21} /></span>
          <span>ResumeMatch <b>AI</b></span>
        </Link>
        <div className="public-header-action">
          <span>{isSignup ? "Already have an account?" : "New to ResumeMatch?"}</span>
          <Link to={isSignup ? "/signin" : "/signup"}>{isSignup ? "Sign in" : "Create account"}</Link>
        </div>
      </header>

      <main className="auth-main">
        <section className="auth-form-side">
          <div className="auth-form-wrap">
            <div className="auth-kicker"><ShieldCheck size={14} /> YOUR HIRING WORKSPACE</div>
            <h1>{isSignup ? "Create your account" : "Welcome back"}</h1>
            <p className="auth-subtitle">
              {isSignup
                ? "Set up your workspace to evaluate candidates and keep your assessments organized."
                : "Sign in to continue to your candidate assessments."}
            </p>

            {status === "unavailable" && (
              <div className="auth-api-warning" role="status">
                <TriangleAlert size={15} /> The account service is currently unavailable. Check the backend connection.
              </div>
            )}
            {error && (
              <div className="auth-error" role="alert">
                <TriangleAlert size={15} /> <span>{error}</span>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit}>
              {isSignup && (
                <label className="auth-field">
                  <span>Full name</span>
                  <input
                    autoComplete="name"
                    maxLength={100}
                    minLength={2}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="Your name"
                    required
                    value={fullName}
                  />
                </label>
              )}
              <label className="auth-field">
                <span>Work email</span>
                <input
                  autoComplete="email"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@company.com"
                  required
                  type="email"
                  value={email}
                />
              </label>
              <label className="auth-field">
                <span>Password</span>
                <input
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  minLength={isSignup ? 12 : undefined}
                  maxLength={128}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={isSignup ? "At least 12 characters" : "Enter your password"}
                  required
                  type="password"
                  value={password}
                />
                {isSignup && <small>Use at least 12 characters.</small>}
              </label>
              {isSignup && (
                <label className="auth-field">
                  <span>Confirm password</span>
                  <input
                    autoComplete="new-password"
                    maxLength={128}
                    onChange={(event) => setPasswordConfirmation(event.target.value)}
                    placeholder="Re-enter your password"
                    required
                    type="password"
                    value={passwordConfirmation}
                  />
                </label>
              )}
              <button className="auth-submit" type="submit" disabled={submitting}>
                {submitting
                  ? <><LoaderCircle className="spin" size={16} /> {isSignup ? "Creating account…" : "Signing in…"}</>
                  : <>{isSignup ? "Create account" : "Sign in"} <ArrowRight size={16} /></>}
              </button>
            </form>

            <p className="auth-switch">
              {isSignup ? "Already have an account?" : "Don’t have an account?"}{" "}
              <Link to={isSignup ? "/signin" : "/signup"} state={location.state}>
                {isSignup ? "Sign in" : "Create an account"}
              </Link>
            </p>
            {isSignup && (
              <p className="auth-terms">
                By creating an account, you confirm you’re authorized to submit candidate information for evaluation.
              </p>
            )}
          </div>
        </section>

        <aside className="auth-product-side">
          <div className="auth-product-content">
            <span className="auth-product-eyebrow">RESUME EVALUATION, WITH CONTEXT</span>
            <h2>Make every candidate review more considered.</h2>
            <p>Bring role requirements and resume evidence together in one clear, reviewable assessment.</p>
            <div className="auth-product-flow">
              <div className="flow-item">
                <span className="flow-icon"><FileText size={17} /></span>
                <span><strong>Resume</strong><small>Experience and skills</small></span>
              </div>
              <span className="flow-connector" />
              <div className="flow-item">
                <span className="flow-icon"><Scale size={17} /></span>
                <span><strong>Role criteria</strong><small>Requirements and priorities</small></span>
              </div>
              <span className="flow-connector" />
              <div className="flow-item">
                <span className="flow-icon success"><BadgeCheck size={17} /></span>
                <span><strong>Evidence-led review</strong><small>Score, coverage, and sources</small></span>
              </div>
            </div>
            <div className="auth-product-footnote"><FileCheck2 size={14} /> AI supports review; hiring decisions stay with your team.</div>
          </div>
          <span className="auth-orb orb-one" />
          <span className="auth-orb orb-two" />
        </aside>
      </main>
      <footer className="auth-footer"><span>ResumeMatch AI</span><span>Candidate information should be handled responsibly.</span></footer>
    </div>
  );
};

export default AuthPage;
