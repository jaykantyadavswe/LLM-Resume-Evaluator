from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel

from app.api.schemas.evaluation import OverallEvaluation


class EvaluationHistoryItem(BaseModel):
    id: UUID
    filename: str
    job_title: str | None
    company: str | None
    overall_score: float
    recommendation: str
    score_status: str
    created_at: datetime


class EvaluationHistoryDetail(EvaluationHistoryItem):
    evaluation: OverallEvaluation


class EvaluationHistoryPage(BaseModel):
    items: list[EvaluationHistoryItem]
    total: int
    limit: int
    offset: int


class DailyEvaluationCount(BaseModel):
    day: date
    count: int


class UsageSummary(BaseModel):
    total_evaluations: int
    evaluations_this_month: int
    average_match_score: float | None
    strong_matches: int
    moderate_matches: int
    low_matches: int
    recent_activity: list[DailyEvaluationCount]


class EvaluationCreatedResponse(BaseModel):
    id: UUID
    filename: str
    evaluation: OverallEvaluation
    status: str
    created_at: datetime
