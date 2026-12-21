
import re

from app.api.schemas.resume import ResumeData
from app.api.schemas.job_description import JobDescription
from app.api.schemas.eligibility import (
    EducationMatch,
    ExperienceMatch,
    EligibilityResult,
)


# --------------------------------------------------
# EDUCATION HELPERS
# --------------------------------------------------

def normalize_education_text(value: str) -> str:
    """Normalize text for consistent education comparisons."""
    text = value.lower()
    text = re.sub(r"[^a-z0-9]+", " ", text)
    return " ".join(text.split())


def get_degree_level(value: str) -> int | None:
    """
    Return:
        1 = Bachelor's
        2 = Master's
        3 = Doctoral

    None means the degree level could not be identified.
    """
    text = normalize_education_text(value)

    if re.search(
        r"\b(phd|doctorate|doctoral)\b",
        text,
    ):
        return 3

    if re.search(
        r"\b(master|masters|m tech|m e|mca|m sc|mba|m com)\b",
        text,
    ):
        return 2

    if re.search(
        r"\b(bachelor|bachelors|b tech|b e|bca|b sc|b a|b com)\b",
        text,
    ):
        return 1

    return None

def matches_field_requirement(
    candidate_field: str,
    required_text: str
) -> bool | None:

    candidate = normalize_education_text(candidate_field)
    required = normalize_education_text(required_text)

    field_aliases = {
        "computer science": [
            "computer science",
            "cse",
            "computer engineering",
        ],
        "information technology": [
            "information technology",
            "information tech",
        ],
        "data science": [
            "data science",
        ],
        "engineering": [
            "engineering",
        ],
    }

    required_field = None

    for field, aliases in field_aliases.items():
        if any(alias in required for alias in aliases):
            required_field = field
            break

    # No specific field requirement
    if required_field is None:
        return True

    # Candidate field is missing
    if not candidate:
        return None

    aliases = field_aliases[required_field]

    return any(alias in candidate for alias in aliases)

def get_required_education_qualifications(
    qualifications: list[str],
) -> list[str]:
    """Keep qualifications that appear to specify a degree requirement."""
    degree_terms = (
        "degree",
        "b.tech",
        "btech",
        "bachelor",
        "bca",
        "b.sc",
        "bsc",
        "master",
        "m.tech",
        "mtech",
        "mba",
        "phd",
        "doctorate",
    )

    return [
        qualification
        for qualification in qualifications
        if any(
            term in qualification.lower()
            for term in degree_terms
        )
    ]


def get_required_field(requirement: str) -> str | None:
    """
    Extract a field of study from a degree requirement.

    Returns None for a general degree requirement, including
    'Bachelor's degree in any discipline'.
    """
    text = normalize_education_text(requirement)

    general_phrases = (
        "any discipline",
        "any stream",
        "any field",
        "any specialization",
        "any branch",
    )

    if any(phrase in text for phrase in general_phrases):
        return None

    field_aliases = {
        "computer science": (
            "computer science",
            "computer sciences",
            "cse",
            "computer engineering",
        ),
        "information technology": (
            "information technology",
            "information tech",
            "it",
        ),
        "data science": (
            "data science",
            "data analytics",
        ),
        "software engineering": (
            "software engineering",
            "software development",
        ),
        "mechanical engineering": (
            "mechanical engineering",
            "mechanical",
        ),
        "electrical engineering": (
            "electrical engineering",
            "electrical",
        ),
        "electronics engineering": (
            "electronics engineering",
            "electronics",
            "ece",
        ),
        "engineering": (
            "engineering",
        ),
    }

    for canonical_field, aliases in field_aliases.items():
        if any(
            re.search(rf"\b{re.escape(alias)}\b", text)
            for alias in aliases
        ):
            return canonical_field

    # Remove degree-related words to identify other explicit fields.
    cleaned = re.sub(
        r"\b("
        r"bachelor|bachelors|master|masters|degree|diploma|"
        r"btech|mtech|bca|mca|bsc|msc|mba|phd|doctorate|"
        r"of|in|any|discipline|stream|field|branch|"
        r"specialization|required|minimum"
        r")\b",
        " ",
        text,
    )

    cleaned = " ".join(cleaned.split())

    return cleaned or None


def education_field_matches(
    candidate_field: str,
    required_field: str,
) -> bool:
    """Compare candidate and required fields of study."""
    candidate_text = normalize_education_text(candidate_field)
    required_text = normalize_education_text(required_field)

    if not candidate_text or not required_text:
        return False

    aliases = {
        "computer science": ("computer science", "cse", "computer engineering"),
        "information technology": ("information technology", "information tech"),
        "data science": ("data science", "data analytics"),
        "software engineering": ("software engineering", "software development"),
        "mechanical engineering": ("mechanical engineering", "mechanical"),
        "electrical engineering": ("electrical engineering", "electrical"),
        "electronics engineering": ("electronics engineering", "electronics", "ece"),
        "engineering": ("engineering",),
    }

    required_aliases = aliases.get(required_text, (required_text,))

    return any(
        re.search(rf"\b{re.escape(alias)}\b", candidate_text)
        for alias in required_aliases
    )


# --------------------------------------------------
# EDUCATION EVALUATION
# --------------------------------------------------

def evaluate_education(
    resume: ResumeData,
    job: JobDescription,
) -> EducationMatch:

    candidate_qualifications = []

    for education in resume.education:
        qualification = " ".join(
            value
            for value in [
                education.degree,
                education.field_of_study,
            ]
            if value
        )

        if qualification:
            candidate_qualifications.append(qualification)

    required_qualifications = get_required_education_qualifications(
        job.qualifications
    )

    if not required_qualifications:
        return EducationMatch(
            matched=None,
            candidate_qualification=candidate_qualifications,
            required_qualification=[],
            explanation="No explicit degree requirement identified.",
        )

    if not resume.education:
        return EducationMatch(
            matched=None,
            candidate_qualification=[],
            required_qualification=required_qualifications,
            explanation="Education information not evidenced in resume.",
        )

    matched = False
    unverified = False

    for requirement in required_qualifications:
        required_level = get_degree_level(requirement)
        required_field = get_required_field(requirement)

        # The requirement itself could not be interpreted reliably.
        if required_level is None:
            unverified = True
            continue

        for education in resume.education:
            candidate_degree = education.degree or ""
            candidate_field = education.field_of_study or ""

            candidate_level = get_degree_level(candidate_degree)

            # Degree level is not identifiable.
            if candidate_level is None:
                unverified = True
                continue

            # A lower degree cannot satisfy a higher degree requirement.
            if candidate_level < required_level:
                continue

            # No specific field required: degree level is sufficient.
            if required_field is None:
                matched = True
                break

            # Check the field from this same education record.
            candidate_education_text = " ".join(
                value
                for value in [candidate_degree, candidate_field]
                if value
            )

            if not candidate_education_text.strip():
                unverified = True
                continue

            if not candidate_field:
                # The field might be present in the degree title.
                if education_field_matches(
                    candidate_degree,
                    required_field,
                ):
                    matched = True
                    break

                unverified = True
                continue

            if education_field_matches(
                candidate_education_text,
                required_field,
            ):
                matched = True
                break

        if matched:
            break

    if matched:
        status = True
        explanation = (
            "Candidate education matches the recognized degree requirement."
        )
    elif unverified:
        status = None
        explanation = (
            "Not enough education information to verify the requirement."
        )
    else:
        status = False
        explanation = (
            "Candidate education does not match the required degree level "
            "or field of study."
        )

    return EducationMatch(
        matched=status,
        candidate_qualification=candidate_qualifications,
        required_qualification=required_qualifications,
        explanation=explanation,
    )


# --------------------------------------------------
# EXPERIENCE HELPERS
# --------------------------------------------------

def parse_duration_months(duration: str) -> int | None:
    """
    Parse durations such as:
        2 years
        18 months
        1 year 6 months
        2 yrs 3 mos
        1.5 years
    """
    if not duration or not duration.strip():
        return None

    text = duration.lower()

    matches = re.findall(
        r"(\d+(?:\.\d+)?)\s*"
        r"(years?|yrs?|months?|mos?)\b",
        text,
    )

    if not matches:
        return None

    total_months = 0

    for value, unit in matches:
        amount = float(value)

        if unit.startswith(("year", "yr")):
            total_months += round(amount * 12)
        else:
            total_months += round(amount)

    return total_months


def parse_minimum_experience_months(
    requirement: str,
) -> int | None:
    """
    Extract the minimum experience from requirements such as:
        0-2 years
        1-3 years
        2+ years
        At least 2 years
        18 months
    """
    if not requirement:
        return None

    text = requirement.lower()

    number = r"(\d+(?:\.\d+)?)"
    unit = r"(years?|yrs?|months?|mos?)"

    # Examples: 0-2 years, 1-3 years
    range_match = re.search(
        rf"{number}\s*[-–]\s*{number}\s*{unit}\b",
        text,
    )

    if range_match:
        minimum = float(range_match.group(1))
        duration_unit = range_match.group(3)

        if duration_unit.startswith(("year", "yr")):
            return round(minimum * 12)

        return round(minimum)

    # Examples: 2+ years, at least 2 years, 18 months
    minimum_match = re.search(
        rf"(?:at least\s*)?{number}\s*\+?\s*{unit}\b",
        text,
    )

    if minimum_match:
        minimum = float(minimum_match.group(1))
        duration_unit = minimum_match.group(2)

        if duration_unit.startswith(("year", "yr")):
            return round(minimum * 12)

        return round(minimum)

    return None


# --------------------------------------------------
# EXPERIENCE EVALUATION
# --------------------------------------------------

def evaluate_experience(
    resume: ResumeData,
    job: JobDescription,
) -> ExperienceMatch:

    candidate_experience = []
    total_months = 0
    unknown_duration = False

    for experience in resume.experience:
        details = " - ".join(
            value
            for value in [
                experience.role,
                experience.company,
                experience.duration,
            ]
            if value
        )

        if details:
            candidate_experience.append(details)

        duration_months = parse_duration_months(
            experience.duration or ""
        )

        if duration_months is None:
            unknown_duration = True
        else:
            total_months += duration_months

    required = job.experience_required

    if not required:
        return ExperienceMatch(
            candidate_experience=candidate_experience,
            required_experience=None,
            total_experience_months=(
                None if unknown_duration else total_months
            ),
            matched=None,
            explanation="No experience requirement specified.",
        )

    minimum_months = parse_minimum_experience_months(required)

    if minimum_months is None:
        return ExperienceMatch(
            candidate_experience=candidate_experience,
            required_experience=required,
            total_experience_months=None,
            matched=None,
            explanation="Could not interpret the experience requirement.",
        )

    if not resume.experience:
        return ExperienceMatch(
            candidate_experience=[],
            required_experience=required,
            total_experience_months=None,
            matched=None,
            explanation="No experience information found in the resume.",
        )

    if unknown_duration:
        return ExperienceMatch(
            candidate_experience=candidate_experience,
            required_experience=required,
            total_experience_months=None,
            matched=None,
            explanation=(
                "Some experience durations could not be verified."
            ),
        )

    matched = total_months >= minimum_months

    return ExperienceMatch(
        candidate_experience=candidate_experience,
        required_experience=required,
        total_experience_months=total_months,
        matched=matched,
        explanation=(
            "Candidate meets the minimum experience requirement."
            if matched
            else "Candidate's documented experience is below the minimum requirement."
        ),
    )


# --------------------------------------------------
# COMPLETE ELIGIBILITY EVALUATION
# --------------------------------------------------

def evaluate_eligibility(
    resume: ResumeData,
    job: JobDescription,
) -> EligibilityResult:

    return EligibilityResult(
        education=evaluate_education(resume, job),
        experience=evaluate_experience(resume, job),
    )
