import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { LoaderCircle, RefreshCw, TriangleAlert } from "lucide-react";
import Navbar from "./components/Navbar";
import MarketingNavbar from "./components/MarketingNavbar";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import HowItWorks from "./pages/HowItWorks";
import About from "./pages/About";
import LandingPage from "./pages/LandingPage";
import { HistoryDetailPage, HistoryPage } from "./pages/History";
import { useAuth } from "./auth/useAuth";

function App() {
  return (
    <Routes>
      <Route element={<MarketingLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/about" element={<About />} />
      </Route>
      <Route element={<PublicRoute />}>
        <Route path="/signin" element={<AuthPage mode="signin" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
      </Route>
      <Route element={<ProtectedLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/assessments/new" element={<Home />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/history/:id" element={<HistoryDetailPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function PublicRoute() {
  const { status } = useAuth();
  if (status === "loading") return <FullScreenMessage loading />;
  if (status === "authenticated") return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

function MarketingLayout() {
  const { status } = useAuth();
  return (
    <>
      {status === "authenticated" ? <Navbar /> : <MarketingNavbar />}
      <main className="main-content"><Outlet /></main>
    </>
  );
}

function ProtectedLayout() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === "loading") return <FullScreenMessage loading />;
  if (status === "unavailable") return <BackendUnavailable />;
  if (status !== "authenticated") {
    return <Navigate to="/signin" replace state={{ from: location }} />;
  }

  return (
    <>
      <Navbar />
      <main className="main-content"><Outlet /></main>
    </>
  );
}

function FullScreenMessage({ loading = false }: { loading?: boolean }) {
  return (
    <main className="full-screen-state">
      <span className="full-screen-icon">{loading ? <LoaderCircle className="spin" size={20} /> : <TriangleAlert size={20} />}</span>
      <strong>{loading ? "Checking your account…" : "Something went wrong"}</strong>
      <p>{loading ? "Loading your secure workspace." : "Please try again."}</p>
    </main>
  );
}

function BackendUnavailable() {
  const { refreshAccount } = useAuth();
  const navigate = useNavigate();

  return (
    <main className="full-screen-state">
      <span className="full-screen-icon warning"><TriangleAlert size={20} /></span>
      <strong>Account service unavailable</strong>
      <p>Check that the API and database are running, then retry.</p>
      <div className="full-screen-actions">
        <button type="button" className="primary-link-button" onClick={() => void refreshAccount()}>
          <RefreshCw size={15} /> Retry connection
        </button>
        <button type="button" className="plain-button" onClick={() => navigate("/signin")}>Go to sign in</button>
      </div>
    </main>
  );
}

export default App;
