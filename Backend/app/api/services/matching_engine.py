
import re
from app.api.schemas.resume import ResumeData
from app.api.schemas.job_description import JobDescription
from app.api.schemas.matching import SkillMatchResult

from app.api.services.resume_normalizer import normalize_skill


def get_normalized_key(skill: str | None) -> str | None:
    if not skill or not skill.strip():
        return None

    normalized = normalize_skill(skill)

    if not normalized:
        return None

    return normalized.strip().lower()


def unique_normalized_skills(skills: list[str]) -> list[str]:
    result = []
    seen = set()

    for skill in skills:
        key = get_normalized_key(skill)

        if key and key not in seen:
            seen.add(key)
            result.append(skill)

    return result


# --------------------------------------------------
# 1. Collect all skills from resume
# --------------------------------------------------

def get_resume_skills(resume: ResumeData) -> set[str]:
    skills = set()

    # General resume skills
    for skill in resume.skills:
        normalized = normalize_skill(skill)

        if normalized:
            skills.add(normalized.lower())

    # Skills from experience
    for experience in resume.experience:
        for skill in experience.technologies:
            normalized = normalize_skill(skill)

            if normalized:
                skills.add(normalized.lower())

    # Skills from projects
    for project in resume.projects:
        for skill in project.technologies:
            normalized = normalize_skill(skill)

            if normalized:
                skills.add(normalized.lower())

    return skills


NOSQL_DATABASES = (
    "mongodb",
    "cassandra",
    "couchdb",
    "dynamodb",
    "redis",
    "firebase",
    "firestore",
)


def find_matching_resume_skill(
    job_skill: str,
    resume_skill_keys: set[str]
) -> str | None:

    normalized_job_skill = normalize_skill(job_skill)

    if not normalized_job_skill:
        return None

    job_key = normalized_job_skill.lower()

    # Exact match
    if job_key in resume_skill_keys:
        return job_key

    # NoSQL category match
    if job_key == "nosql":
        for database in NOSQL_DATABASES:
            if database in resume_skill_keys:
                return database

    return None


# --------------------------------------------------
# 2. Calculate skill coverage
# --------------------------------------------------

def calculate_coverage(matched: int, total: int) -> float | None:
    if total == 0:
        return None

    return round((matched / total) * 100, 2)


# --------------------------------------------------
# 3. Collect all skill evidence
# --------------------------------------------------


def contains_skill(text: str, skill: str) -> bool:
    """
    Check whether a skill is explicitly mentioned in text.
    Uses word boundaries to reduce false positives.
    """

    if not text or not skill:
        return False

    pattern = rf"(?<!\w){re.escape(skill)}(?!\w)"

    return bool(
        re.search(pattern, text, re.IGNORECASE)
    )


def collect_skill_evidence(resume: ResumeData) -> dict:

    evidence = {}

    def add_evidence(skill: str, source: str, details: str):

        normalized = normalize_skill(skill)

        if not normalized or not details:
            return

        key = normalized.lower()

        if key not in evidence:
            evidence[key] = {
                "skill": normalized,
                "evidence": []
            }

        record = {
            "evidence_source": source,
            "evidence_details": details.strip()
        }

        if record not in evidence[key]["evidence"]:
            evidence[key]["evidence"].append(record)

    # 1. General resume skills
    for skill in resume.skills:
        add_evidence(
            skill=skill,
            source="resume_skills",
            details=skill
        )

    # 2. Experience evidence
    for experience in resume.experience:

        context = (
            f"{experience.role or 'Role'} at "
            f"{experience.company or 'Company'}"
        )

        for skill in experience.technologies:
            add_evidence(
                skill=skill,
                source="experience",
                details=f"{context}: {skill}"
            )

        # Match technologies against original responsibilities
        for responsibility in experience.responsibilities:

            for skill in experience.technologies:

                if contains_skill(responsibility, skill):
                    add_evidence(
                        skill=skill,
                        source="experience",
                        details=responsibility
                    )

    # 3. Project evidence
    for project in resume.projects:

        context = project.name or "Project"

        for skill in project.technologies:

            add_evidence(
                skill=skill,
                source="project",
                details=f"{context}: {skill}"
            )

            if contains_skill(project.description or "", skill):
                add_evidence(
                    skill=skill,
                    source="project",
                    details=project.description
                )

    return evidence


# --------------------------------------------------
# 4. Get primary evidence for a skill
# --------------------------------------------------

def get_primary_evidence(
    evidence_map: dict,
    skill: str
) -> dict:

    normalized = normalize_skill(skill)

    if not normalized:
        return {
            "evidence_source": None,
            "evidence_details": None
        }

    key = normalized.lower()

    skill_data = evidence_map.get(key, {})

    records = skill_data.get("evidence", [])

    if records:
        return records[0]

    return {
        "evidence_source": None,
        "evidence_details": None
    }


# --------------------------------------------------
# 5. Match resume with job description
# --------------------------------------------------

def match_resume_with_job(
    resume: ResumeData,
    job: JobDescription
) -> SkillMatchResult:

    # 1. Collect candidate skills and evidence
    resume_skills = get_resume_skills(resume)
    evidence_map = collect_skill_evidence(resume)

    # 2. Normalize JD skills and remove duplicates
    required_skills = unique_normalized_skills(job.required_skills)
    preferred_skills = unique_normalized_skills(job.preferred_skills)

    required_groups = [
        group for group in job.alternative_skill_groups
        if group.priority == "required"
    ]

    preferred_groups = [
        group for group in job.alternative_skill_groups
        if group.priority == "preferred"
    ]


# --------------------------------------------------
# 5.1 Match required skills
# --------------------------------------------------

    required_matches = {
        skill: find_matching_resume_skill(skill, resume_skills)
        for skill in required_skills
    }

    matched_required = [
        skill for skill, match in required_matches.items()
        if match is not None
    ]

    missing_required = [
        skill for skill, match in required_matches.items()
        if match is None
    ]


# --------------------------------------------------
# 5.2 Match preferred skills
# --------------------------------------------------

    preferred_matches = {
        skill: find_matching_resume_skill(skill, resume_skills)
        for skill in preferred_skills
    }

    matched_preferred = [
        skill for skill, match in preferred_matches.items()
        if match is not None
    ]

    missing_preferred = [
        skill for skill, match in preferred_matches.items()
        if match is None
    ]


# --------------------------------------------------
# 5.3 Match alternative skill groups
# --------------------------------------------------

    matched_groups = []
    missing_required_groups = []
    missing_preferred_groups = []

    for group in job.alternative_skill_groups:

        matched_result = None

        for skill in group.alternatives:
            actual_resume_skill = find_matching_resume_skill(
                skill,
                resume_skills
            )

            if actual_resume_skill is not None:
                matched_result = (skill, actual_resume_skill)
                break

        if matched_result:

            matched_skill, actual_resume_skill = matched_result

            evidence = get_primary_evidence(
                evidence_map,
                actual_resume_skill
            )

            matched_groups.append({
                "group_name": group.group_name,
                "alternatives": group.alternatives,
                "matched": True,
                "matched_skill": matched_skill,
                "evidence_source": evidence["evidence_source"],
                "evidence_details": evidence["evidence_details"],
                "priority": group.priority,
            })

        else:
            if group.priority == "required":
                missing_required_groups.append(group.group_name)
            else:
                missing_preferred_groups.append(group.group_name)

    missing_groups = (
        missing_required_groups + missing_preferred_groups
    )

    # --------------------------------------------------
    # 5.4 Calculate required coverage
    # --------------------------------------------------

    matched_required_groups = sum(
        1 for group in matched_groups
        if group["priority"] == "required"
    )

    total_required = (
        len(required_skills) + len(required_groups)
    )

    total_matched_required = (
        len(matched_required) + matched_required_groups
    )

    required_coverage = calculate_coverage(
        total_matched_required,
        total_required
    )

    # --------------------------------------------------
    # 5.5 Calculate preferred coverage
    # --------------------------------------------------

    matched_preferred_groups = sum(
        1 for group in matched_groups
        if group["priority"] == "preferred"
    )

    total_preferred = (
        len(preferred_skills) + len(preferred_groups)
    )

    total_matched_preferred = (
        len(matched_preferred) + matched_preferred_groups
    )

    preferred_coverage = calculate_coverage(
        total_matched_preferred,
        total_preferred
    )

    # --------------------------------------------------
    # 5.6 Calculate overall skill score
    # --------------------------------------------------

    if required_coverage is None:
        skill_match_score = None

    elif preferred_coverage is not None:
        skill_match_score = round(
            (required_coverage * 0.70)
            + (preferred_coverage * 0.30),
            2
        )

    else:
        skill_match_score = required_coverage

    
# --------------------------------------------------
# 5.7 Collect evidence for all JD skills
# --------------------------------------------------

    all_job_skills = list(
        dict.fromkeys(
            required_skills
            + preferred_skills
            + [
                skill
                for group in job.alternative_skill_groups
                for skill in group.alternatives
            ]
        )
    )

    skill_evidence = []

    for skill in all_job_skills:

        actual_resume_skill = find_matching_resume_skill(
            skill,
            resume_skills
        )

        matched = actual_resume_skill is not None

        skill_data = (
            evidence_map.get(actual_resume_skill, {})
            if matched else {}
        )

        skill_evidence.append({
            "skill": skill,
            "matched": matched,
            "evidence": skill_data.get("evidence", [])
        })

    # --------------------------------------------------
    # 5.8 Return matching results
    # --------------------------------------------------

    return SkillMatchResult(
        matched_required_skills=matched_required,
        not_evidenced_required_skills=missing_required,

        matched_preferred_skills=matched_preferred,
        not_evidenced_preferred_skills=missing_preferred,

        matched_alternative_groups=matched_groups,
        not_evidenced_alternative_groups=missing_groups,

        not_evidenced_required_alternative_groups=(
            missing_required_groups
        ),
        not_evidenced_preferred_alternative_groups=(
            missing_preferred_groups
        ),

        required_coverage=required_coverage,
        preferred_coverage=preferred_coverage,
        skill_match_score=skill_match_score,

        skill_evidence=skill_evidence
    )
