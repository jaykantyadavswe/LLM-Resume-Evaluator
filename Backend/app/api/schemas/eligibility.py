from pydantic import BaseModel


class EducationMatch(BaseModel):
    matched: bool | None = None
    candidate_qualification: list[str] = []
    required_qualification: list[str] = []
    explanation: str


class ExperienceMatch(BaseModel):
    candidate_experience: list[str] = []
    required_experience: str | None = None
    total_experience_months: int | None = None
    matched: bool | None = None
    explanation: str


class EligibilityResult(BaseModel):
    education: EducationMatch
    experience: ExperienceMatch