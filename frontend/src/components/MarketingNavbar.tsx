import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowRight, GraduationCap, Menu, X } from "lucide-react";

const navLinkClass = (isActive: boolean) =>
  `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
    isActive
      ? "bg-white text-slate-950 shadow-sm ring-1 ring-slate-200/80"
      : "text-slate-600 hover:bg-white/80 hover:text-slate-950"
  }`;

const MarketingNavbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => setMobileMenuOpen(false);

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
          <NavLink to="/how-it-works" className={({ isActive }) => navLinkClass(isActive)}>
            How it works
          </NavLink>
          <NavLink to="/about" className={({ isActive }) => navLinkClass(isActive)}>
            About
          </NavLink>
        </nav>

        <div className="hidden shrink-0 items-center gap-5 md:flex">
          <Link className="text-sm font-semibold text-slate-600 transition-colors hover:text-slate-950" to="/signin">
            Sign in
          </Link>
          <Link
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal-800 px-5 text-sm font-semibold text-white shadow-md shadow-teal-900/15 transition-all hover:-translate-y-0.5 hover:bg-teal-900 hover:shadow-lg"
            to="/signup"
            aria-label="Get started by creating an account"
          >
            Get started <ArrowRight size={16} />
          </Link>
        </div>

        <button
          type="button"
          className="grid size-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-50 md:hidden"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
          aria-controls="marketing-mobile-menu"
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div id="marketing-mobile-menu" className="border-t border-slate-200/80 bg-white px-4 pb-5 pt-3 sm:px-6 md:hidden">
          <nav className="grid gap-1" aria-label="Mobile navigation">
            <NavLink to="/" end className={({ isActive }) => navLinkClass(isActive)} onClick={closeMobileMenu}>
              Home
            </NavLink>
            <NavLink to="/how-it-works" className={({ isActive }) => navLinkClass(isActive)} onClick={closeMobileMenu}>
              How it works
            </NavLink>
            <NavLink to="/about" className={({ isActive }) => navLinkClass(isActive)} onClick={closeMobileMenu}>
              About
            </NavLink>
          </nav>
          <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-4">
            <Link
              className="flex-1 text-center text-sm font-semibold text-slate-600"
              to="/signin"
              onClick={closeMobileMenu}
            >
              Sign in
            </Link>
            <Link
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-teal-800 px-4 text-sm font-semibold text-white shadow-md shadow-teal-900/15"
              to="/signup"
              onClick={closeMobileMenu}
            >
              Get started <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default MarketingNavbar;
