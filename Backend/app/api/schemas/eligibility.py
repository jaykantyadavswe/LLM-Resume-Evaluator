from pydantic import BaseModel, Field


class EducationMatch(BaseModel):
    matched: bool | None = None
    candidate_qualification: list[str] = Field(default_factory=list)
    required_qualification: list[str] = Field(default_factory=list)
    explanation: str


class ExperienceMatch(BaseModel):
    candidate_experience: list[str] = Field(default_factory=list)
    required_experience: str | None = None
    total_experience_months: int | None = None
    matched: bool | None = None
    explanation: str


class EligibilityResult(BaseModel):
    education: EducationMatch
    experience: ExperienceMatch