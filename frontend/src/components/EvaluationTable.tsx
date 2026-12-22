import { Link } from "react-router-dom";
import { ArrowUpRight, Trash2 } from "lucide-react";
import type { EvaluationHistoryItem } from "../types/index";

interface EvaluationTableProps {
  items: EvaluationHistoryItem[];
  onDelete?: (id: string) => void;
  deletingId?: string | null;
  emptyTitle?: string;
  emptyMessage?: string;
}

export default function EvaluationTable({
  items,
  onDelete,
  deletingId,
  emptyTitle = "No assessments yet",
  emptyMessage = "Run a candidate assessment and it will appear here.",
}: EvaluationTableProps) {
  if (items.length === 0) {
    return (
      <div className="table-empty">
        <span className="table-empty-icon"><ArrowUpRight size={18} /></span>
        <strong>{emptyTitle}</strong>
        <p>{emptyMessage}</p>
        <Link className="empty-action" to="/assessments/new">Start an assessment</Link>
      </div>
    );
  }

  return (
    <div className="table-scroll">
      <table className="evaluation-table">
        <thead>
          <tr>
            <th>Candidate / file</th>
            <th>Role</th>
            <th>Match</th>
            <th>Recommendation</th>
            <th>Assessed</th>
            <th><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <Link className="candidate-cell" to={`/history/${item.id}`}>
                  <span className="candidate-file-icon">{item.filename.split(".").pop()?.toUpperCase() || "FILE"}</span>
                  <span><strong>{item.filename}</strong><small>{item.score_status === "provisional" ? "Needs review" : "Assessment complete"}</small></span>
                </Link>
              </td>
              <td><span className="table-role">{item.job_title || "Role not specified"}</span><small className="table-company">{item.company || "—"}</small></td>
              <td><strong className="table-score">{item.overall_score.toFixed(1)}%</strong></td>
              <td><span className={`recommendation-tag ${recommendationClass(item.recommendation)}`}>{item.recommendation}</span></td>
              <td><time className="table-date" dateTime={item.created_at}>{formatDate(item.created_at)}</time></td>
              <td>
                {onDelete && (
                  <button
                    className="table-delete"
                    type="button"
                    aria-label={`Delete assessment for ${item.filename}`}
                    disabled={deletingId === item.id}
                    onClick={() => onDelete(item.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function recommendationClass(recommendation: string): string {
  if (recommendation === "Strong Match") return "strong";
  if (recommendation === "Moderate Match") return "moderate";
  return "low";
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}
