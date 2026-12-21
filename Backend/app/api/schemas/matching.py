
from pydantic import BaseModel, Field
from typing import Literal

class EvidenceRecord(BaseModel):
    evidence_source: str
    evidence_details: str


class SkillEvidence(BaseModel):
    skill: str
    matched: bool
    evidence: list[EvidenceRecord] = Field(default_factory=list)


class AlternativeSkillMatch(BaseModel):
    group_name: str
    alternatives: list[str] = Field(default_factory=list)
    matched: bool
    matched_skill: str | None = None
    evidence_source: str | None = None
    evidence_details: str | None = None
    priority: Literal["required", "preferred"] = "required"


class SkillMatchResult(BaseModel):
    matched_required_skills: list[str] = Field(default_factory=list)
    not_evidenced_required_skills: list[str] = Field(default_factory=list)

    matched_preferred_skills: list[str] = Field(default_factory=list)
    not_evidenced_preferred_skills: list[str] = Field(default_factory=list)

    matched_alternative_groups: list[AlternativeSkillMatch] = Field(default_factory=list)
    not_evidenced_alternative_groups: list[str] = Field(default_factory=list)

    required_coverage: float | None = None
    preferred_coverage: float | None = None
    skill_match_score: float | None = None

    skill_evidence: list[SkillEvidence] = Field(default_factory=list)
    not_evidenced_required_alternative_groups: list[str] = Field(default_factory=list)
    not_evidenced_preferred_alternative_groups: list[str] = Field(default_factory=list)
