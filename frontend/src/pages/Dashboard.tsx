import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  FileSearch,
  LoaderCircle,
  TrendingUp,
} from "lucide-react";
import EvaluationTable from "../components/EvaluationTable";
import { useAuth } from "../auth/useAuth";
import { getEvaluationHistory, getUsageSummary } from "../services/Api";
import type { EvaluationHistoryItem, UsageSummary } from "../types/index";

const Dashboard = () => {
  const { user } = useAuth();
  const [usage, setUsage] = useState<UsageSummary | null>(null);
  const [recent, setRecent] = useState<EvaluationHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      getUsageSummary(),
      getEvaluationHistory({ limit: 5 }),
    ])
      .then(([usageResponse, historyResponse]) => {
        if (!active) return;
        setUsage(usageResponse);
        setRecent(historyResponse.items);
        setError(null);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : "Could not load your workspace.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const name = user?.full_name.split(/\s+/)[0] || "there";

  return (
    <div className="app-page workspace-dashboard">
      <section className="relative isolate mb-6 flex flex-col gap-6 overflow-hidden rounded-[24px] bg-gradient-to-br from-slate-950 via-slate-800 to-teal-900 px-6 py-7 text-white shadow-xl shadow-slate-900/10 sm:px-8 sm:py-9 lg:flex-row lg:items-end lg:justify-between">
        <span className="pointer-events-none absolute -right-24 -top-36 z-0 size-96 rounded-full border border-white/10 bg-white/[0.03]" />
        <span className="pointer-events-none absolute -bottom-48 right-1/4 z-0 size-80 rounded-full border border-white/10" />
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-teal-50">
            <span className="size-1.5 rounded-full bg-emerald-300" />
            YOUR WORKSPACE
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Good to see you, {name}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-200">
            Track candidate assessments and review how they performed against role requirements.
          </p>
        </div>
        <Link
          className="group relative z-10 inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-3 rounded-xl bg-white px-5 text-sm font-semibold text-slate-900 shadow-lg shadow-slate-950/15 transition-all hover:-translate-y-0.5 hover:bg-teal-50 sm:w-auto"
          to="/assessments/new"
        >
          <span className="grid size-8 place-items-center rounded-lg bg-teal-50 text-teal-800 transition-colors group-hover:bg-white">
            <FileSearch size={17} />
          </span>
          New assessment
          <ArrowRight className="text-teal-800 transition-transform group-hover:translate-x-0.5" size={16} />
        </Link>
      </section>

      {error && <div className="page-error" role="alert">{error}</div>}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Assessment usage">
        <MetricCard
          icon={<FileSearch size={17} />}
          label="Resumes assessed"
          value={usage?.total_evaluations.toLocaleString() ?? "—"}
          detail="All time"
          tone="violet"
        />
        <MetricCard
          icon={<CalendarDays size={17} />}
          label="Assessed this month"
          value={usage?.evaluations_this_month.toLocaleString() ?? "—"}
          detail="Current calendar month"
          tone="blue"
        />
        <MetricCard
          icon={<TrendingUp size={17} />}
          label="Average match score"
          value={usage?.average_match_score === null || usage?.average_match_score === undefined ? "—" : `${usage.average_match_score.toFixed(1)}%`}
          detail="Across completed assessments"
          tone="green"
        />
        <MetricCard
          icon={<BadgeCheck size={17} />}
          label="Strong matches"
          value={usage?.strong_matches.toLocaleString() ?? "—"}
          detail={`${usage?.moderate_matches ?? "—"} moderate · ${usage?.low_matches ?? "—"} low`}
          tone="amber"
        />
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.8fr)]">
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Assessment activity</h2>
              <p>Completed assessments over the last 7 days</p>
            </div>
            <span className="dashboard-period">Last 7 days</span>
          </div>
          {loading ? (
            <div className="dashboard-chart-state"><LoaderCircle className="spin" size={18} /> Loading activity…</div>
          ) : usage ? (
            <ActivityChart activity={usage.recent_activity} />
          ) : (
            <div className="dashboard-chart-state">Activity will appear after your first assessment.</div>
          )}
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Recommendation mix</h2>
              <p>Assessment outcomes</p>
            </div>
          </div>
          {usage ? (
            <>
              <OutcomeRow label="Strong match" count={usage.strong_matches} tone="strong" total={usage.total_evaluations} />
              <OutcomeRow label="Moderate match" count={usage.moderate_matches} tone="moderate" total={usage.total_evaluations} />
              <OutcomeRow label="Low match" count={usage.low_matches} tone="low" total={usage.total_evaluations} />
              <p className="dashboard-outcome-note">
                Based on completed evaluation recommendations. This is a review aid, not a hiring decision.
              </p>
            </>
          ) : (
            <div className="dashboard-chart-state">
              Recommendations will appear after assessments are available.
            </div>
          )}
        </section>
      </div>

      <section className="dashboard-panel mt-5">
        <div className="dashboard-panel-heading">
          <div>
            <h2>Recent assessments</h2>
            <p>Your latest candidate evaluations</p>
          </div>
          <Link
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-teal-800 transition-colors hover:bg-teal-50"
            to="/history"
          >
            View history <ArrowRight size={15} />
          </Link>
        </div>
        {loading ? <div className="dashboard-chart-state"><LoaderCircle className="spin" size={18} /> Loading assessments…</div> : (
          <EvaluationTable items={recent} />
        )}
      </section>
    </div>
  );
};

function MetricCard({ icon, label, value, detail, tone }: {
  icon: ReactNode;
  label: string;
  value: string;
  detail: string;
  tone: "violet" | "blue" | "green" | "amber";
}) {
  const toneClasses = {
    violet: "bg-teal-50 text-teal-700 ring-teal-100",
    blue: "bg-sky-50 text-sky-700 ring-sky-100",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
  };

  return (
    <article className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-lg hover:shadow-slate-900/5">
      <div className="flex items-center gap-3">
        <span className={`grid size-11 shrink-0 place-items-center rounded-xl ring-1 ${toneClasses[tone]}`}>{icon}</span>
        <span className="text-sm font-medium text-slate-600">{label}</span>
      </div>
      <strong className="mt-5 block text-3xl font-semibold tracking-tight text-slate-900">{value}</strong>
      <span className="mt-1.5 block truncate text-xs text-slate-500">{detail}</span>
    </article>
  );
}

function ActivityChart({ activity }: { activity: UsageSummary["recent_activity"] }) {
  const maxCount = Math.max(...activity.map((day) => day.count), 1);
  return (
    <div className="activity-chart">
      {activity.map((day) => {
        const label = new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(new Date(`${day.day}T12:00:00`));
        const barHeight = day.count === 0 ? 3 : Math.max(10, (day.count / maxCount) * 84);
        return (
          <div className="activity-day" key={day.day} title={`${day.count} assessment${day.count === 1 ? "" : "s"}`}>
            <span className="activity-count">{day.count || ""}</span>
            <div className="activity-bar-wrap"><span style={{ height: `${barHeight}px` }} /></div>
            <span className="activity-label">{label}</span>
          </div>
        );
      })}
    </div>
  );
}

function OutcomeRow({ label, count, tone, total }: { label: string; count: number; tone: string; total: number }) {
  const width = total === 0 ? 0 : (count / total) * 100;
  return (
    <div className="outcome-row">
      <div className="outcome-row-label"><span className={`outcome-dot ${tone}`} />{label}<strong>{count}</strong></div>
      <div className="outcome-track"><span className={tone} style={{ width: `${width}%` }} /></div>
    </div>
  );
}

export default Dashboard;
