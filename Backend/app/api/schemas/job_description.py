
from typing import Literal

from pydantic import BaseModel, Field


class AlternativeSkillGroup(BaseModel):
    group_name: str
    alternatives: list[str] = Field(default_factory=list)
    priority: Literal["required", "preferred"] = "required"


class JobDescription(BaseModel):
    job_title: str | None = None
    company: str | None = None
    job_type: str | None = None
    location: str | None = None

    required_skills: list[str] = Field(default_factory=list)
    preferred_skills: list[str] = Field(default_factory=list)

    alternative_skill_groups: list[AlternativeSkillGroup] = Field(
        default_factory=list
    )

    responsibilities: list[str] = Field(default_factory=list)
    qualifications: list[str] = Field(default_factory=list)
    experience_required: str | None = None
