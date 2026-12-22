import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, LoaderCircle, Search } from "lucide-react";
import EvaluationTable from "../components/EvaluationTable";
import { deleteEvaluation, getEvaluationDetail, getEvaluationHistory } from "../services/Api";
import type {
  EvaluationHistoryDetail,
  EvaluationHistoryPage as HistoryPageData,
} from "../types/index";
import { EvaluationResults } from "./Home";

const PAGE_SIZE = 20;

export function HistoryPage() {
  const [search, setSearch] = useState("");
  const [settledSearch, setSettledSearch] = useState("");
  const [offset, setOffset] = useState(0);
  const [page, setPage] = useState<HistoryPageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSettledSearch(search.trim());
      setOffset(0);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    getEvaluationHistory({ limit: PAGE_SIZE, offset, search: settledSearch })
      .then((response) => {
        if (!active) return;
        setPage(response);
        setError(null);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : "Could not load assessment history.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [offset, settledSearch]);

  const handleDelete = async (id: string) => {
    const item = page?.items.find((record) => record.id === id);
    if (!item || !window.confirm(`Delete the assessment for "${item.filename}"? This cannot be undone.`)) return;

    setDeletingId(id);
    setError(null);
    try {
      await deleteEvaluation(id);
      if (page) {
        const remainingItems = page.items.filter((record) => record.id !== id);
        if (remainingItems.length === 0 && offset > 0) {
          setOffset(Math.max(0, offset - PAGE_SIZE));
        } else {
          setPage({ ...page, items: remainingItems, total: Math.max(0, page.total - 1) });
        }
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not delete this assessment.");
    } finally {
      setDeletingId(null);
    }
  };

  const firstItem = page && page.total > 0 ? offset + 1 : 0;
  const lastItem = page ? Math.min(offset + page.items.length, page.total) : 0;

  return (
    <div className="app-page history-page">
      <div className="dashboard-welcome">
        <div>
          <div className="eyebrow">YOUR WORKSPACE</div>
          <h1>Assessment history</h1>
          <p>Review previous resume assessments, scores, and recommendations.</p>
        </div>
        <Link className="primary-link-button" to="/assessments/new">New assessment <ChevronRight size={16} /></Link>
      </div>

      <section className="surface-card history-card">
        <div className="history-toolbar">
          <div><h2>All assessments</h2><p>{page?.total.toLocaleString() ?? "—"} saved to this account</p></div>
          <label className="history-search">
            <Search size={15} />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setLoading(true);
              }}
              placeholder="Search file, role, or company"
              aria-label="Search assessment history"
            />
          </label>
        </div>

        {error && <div className="page-error" role="alert">{error}</div>}
        {loading ? (
          <div className="table-loading"><LoaderCircle className="spin" size={17} /> Loading history…</div>
        ) : (
          <EvaluationTable
            items={page?.items ?? []}
            onDelete={handleDelete}
            deletingId={deletingId}
            emptyTitle={settledSearch ? "No matching assessments" : "No assessments yet"}
            emptyMessage={settledSearch ? "Try a different filename, role, or company." : "Completed evaluations will be saved here for this account."}
          />
        )}

        <div className="pagination">
          <span>{firstItem}–{lastItem} of {page?.total ?? "—"}</span>
          <div>
            <button type="button" onClick={() => { setLoading(true); setOffset(Math.max(0, offset - PAGE_SIZE)); }} disabled={offset === 0 || loading}>
              <ChevronLeft size={15} /> Previous
            </button>
            <button type="button" onClick={() => { setLoading(true); setOffset(offset + PAGE_SIZE); }} disabled={!page || lastItem >= page.total || loading}>
              Next <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export function HistoryDetailPage() {
  const { id } = useParams();
  const [record, setRecord] = useState<EvaluationHistoryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    getEvaluationDetail(id)
      .then((response) => {
        if (active) setRecord(response);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : "Could not load this assessment.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div className="app-page history-detail-page">
      <Link className="back-link" to="/history"><ArrowLeft size={15} /> Back to history</Link>
      {loading ? (
        <div className="table-loading"><LoaderCircle className="spin" size={17} /> Loading assessment…</div>
      ) : error ? (
        <div className="page-error" role="alert">{error}</div>
      ) : record ? (
        <EvaluationResults response={record} showOpenSavedAssessment={false} />
      ) : null}
    </div>
  );
}
