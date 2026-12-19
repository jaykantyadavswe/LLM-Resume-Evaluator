from pydantic import BaseModel

from app.api.schemas.matching import SkillMatchResult
from app.api.schemas.eligibility import EligibilityResult



class ScoreBreakdown(BaseModel):
    skill_score: float
    skill_weight: float
    education_score: float | None = None
    education_weight: float
    experience_score: float | None = None
    experience_weight: float


class OverallEvaluation(BaseModel):
    job_title: str | None = None
    company: str | None = None

    skill_match: SkillMatchResult
    eligibility: EligibilityResult

    overall_score: float
    recommendation: str
    score_status: str
    unverified_criteria: list[str] = []
    summary: str
    score_breakdown: ScoreBreakdown

