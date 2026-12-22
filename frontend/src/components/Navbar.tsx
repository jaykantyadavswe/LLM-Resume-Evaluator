import { useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ArrowRight, ChevronDown, GraduationCap, History, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "../auth/useAuth";

const navLinkClass = (isActive: boolean) =>
  `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
    isActive
      ? "bg-white text-slate-950 shadow-sm ring-1 ring-slate-200/80"
      : "text-slate-600 hover:bg-white/80 hover:text-slate-950"
  }`;

const Navbar = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const accountMenuRef = useRef<HTMLDetailsElement>(null);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const handleSignOut = async () => {
    setLogoutError(null);
    try {
      await signOut();
      closeMobileMenu();
      navigate("/signin", { replace: true });
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "Could not sign out.");
    }
  };

  const initials = user?.full_name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "U";

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex min-h-[72px] max-w-[1280px] items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">
        <Link
          className="group inline-flex shrink-0 items-center gap-3"
          to="/"
          aria-label="ResumeMatch AI home"
          onClick={closeMobileMenu}
        >
          <span className="grid size-10 place-items-center rounded-2xl bg-gradient-to-br from-slate-800 to-slate-950 text-white shadow-lg shadow-slate-900/15 transition-transform group-hover:-rotate-3">
            <GraduationCap size={21} strokeWidth={2.2} />
          </span>
          <span className="text-[15px] font-bold tracking-tight text-slate-900 sm:text-base">
            ResumeMatch <span className="text-teal-700">AI</span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-1 rounded-full border border-slate-200/80 bg-slate-100/70 p-1 md:flex"
          aria-label="Main navigation"
        >
          <NavLink to="/" end className={({ isActive }) => navLinkClass(isActive)}>
            Home
          </NavLink>
          <NavLink to="/dashboard" className={({ isActive }) => navLinkClass(isActive)}>
            Dashboard
          </NavLink>
          <NavLink to="/how-it-works" className={({ isActive }) => navLinkClass(isActive)}>
            How it works
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => navLinkClass(isActive)}>
            About
          </NavLink>
        </nav>

        <div className="hidden shrink-0 items-center gap-4 md:flex">
          <Link
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white shadow-md shadow-teal-900/15 transition-all hover:-translate-y-0.5 hover:bg-teal-900 hover:shadow-lg"
            to="/assessments/new"
            aria-label="Get started with a new assessment"
          >
            New assessment <ArrowRight size={15} />
          </Link>
          <details className="account-menu" ref={accountMenuRef}>
            <summary className="rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 shadow-sm transition-colors hover:bg-slate-50">
              <span className="account-avatar">{initials}</span>
              <span className="account-name">{user?.full_name ?? "Account"}</span>
              <ChevronDown size={14} />
            </summary>
            <div className="account-popover">
              <div className="account-details">
                <strong>{user?.full_name}</strong>
                <span>{user?.email}</span>
              </div>
              <Link
                className="account-menu-link"
                to="/history"
                onClick={() => {
                  if (accountMenuRef.current) accountMenuRef.current.open = false;
                }}
              >
                <History size={14} /> Assessment history
              </Link>
              {logoutError && <p className="logout-error" role="alert">{logoutError}</p>}
              <button type="button" onClick={handleSignOut}>
                <LogOut size={14} /> Sign out
              </button>
            </div>
          </details>
        </div>

        <button
          type="button"
          className="grid size-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-50 md:hidden"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
          aria-controls="workspace-mobile-menu"
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div id="workspace-mobile-menu" className="border-t border-slate-200/80 bg-white px-4 pb-5 pt-3 sm:px-6 md:hidden">
          <nav className="grid gap-1" aria-label="Mobile navigation">
            <NavLink to="/" end className={({ isActive }) => navLinkClass(isActive)} onClick={closeMobileMenu}>
              Home
            </NavLink>
            <NavLink to="/dashboard" className={({ isActive }) => navLinkClass(isActive)} onClick={closeMobileMenu}>
              Dashboard
            </NavLink>
            <NavLink to="/how-it-works" className={({ isActive }) => navLinkClass(isActive)} onClick={closeMobileMenu}>
              How it works
            </NavLink>
            <NavLink to="/about" className={({ isActive }) => navLinkClass(isActive)} onClick={closeMobileMenu}>
              About
            </NavLink>
          </nav>
          <div className="mt-4 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-3 px-2">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-teal-50 text-sm font-bold text-teal-800 ring-1 ring-teal-100">
                {initials}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-slate-900">{user?.full_name ?? "Account"}</span>
                <span className="block truncate text-xs text-slate-500">{user?.email}</span>
              </span>
            </div>
            <div className="mt-3 grid gap-2">
              <Link
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white shadow-md shadow-teal-900/15"
                to="/assessments/new"
                onClick={closeMobileMenu}
              >
                New assessment <ArrowRight size={15} />
              </Link>
              <Link
                className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                to="/history"
                onClick={closeMobileMenu}
              >
                <History size={16} /> Assessment history
              </Link>
              {logoutError && <p className="logout-error" role="alert">{logoutError}</p>}
              <button
                className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-rose-700 hover:bg-rose-50"
                type="button"
                onClick={handleSignOut}
              >
                <LogOut size={16} /> Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
