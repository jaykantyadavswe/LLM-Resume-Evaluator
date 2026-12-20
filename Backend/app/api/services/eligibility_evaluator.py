import re

from app.api.schemas.resume import ResumeData
from app.api.schemas.job_description import JobDescription
from app.api.schemas.eligibility import (
    EducationMatch,
    ExperienceMatch,
    EligibilityResult
)


def evaluate_education(
    resume: ResumeData,
    job: JobDescription
) -> EducationMatch:

    candidate_qualifications = []

    for education in resume.education:
        qualification = " ".join(
            value for value in [
                education.degree,
                education.field_of_study
            ] if value
        )

        if qualification:
            candidate_qualifications.append(qualification)

    required_qualifications = [
        qualification
        for qualification in job.qualifications
        if any(
            term in qualification.lower()
            for term in ["degree", "b.tech", "bachelor", "bca", "b.sc", "master", "m.tech"]
        )
    ]

    if not required_qualifications:
        return EducationMatch(
            matched=None,
            candidate_qualification=candidate_qualifications,
            required_qualification=[],
            explanation="No explicit degree requirement identified."
        )

    if not candidate_qualifications:
        return EducationMatch(
            matched=None,
            candidate_qualification=[],
            required_qualification=required_qualifications,
            explanation="Education information not evidenced in resume."
        )

    candidate_text = " ".join(
        candidate_qualifications
    ).lower()

    matched = any(
        term in candidate_text
        for term in [
            "b.tech",
            "btech",
            "bachelor",
            "b.e",
            "be",
            "bca",
            "b.sc",
            "m.tech",
            "mtech",
            "master"
        ]
    )

    return EducationMatch(
        matched=matched,
        candidate_qualification=candidate_qualifications,
        required_qualification=required_qualifications,
        explanation=(
            "A potentially relevant degree was found."
            if matched
            else "The listed education does not clearly establish the required degree."
        )
    )


def evaluate_experience(
    resume: ResumeData,
    job: JobDescription
) -> ExperienceMatch:

    candidate_experience = []
    total_months = 0
    unknown_duration = False

    for experience in resume.experience:

        details = " - ".join(
            value for value in [
                experience.role,
                experience.company,
                experience.duration
            ] if value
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
            explanation="No experience requirement specified."
        )

    minimum_months = parse_minimum_experience_months(required)

    if minimum_months is None:
        return ExperienceMatch(
            candidate_experience=candidate_experience,
            required_experience=required,
            total_experience_months=None,
            matched=None,
            explanation="Could not interpret the experience requirement."
        )

    # No experience records: unverified, not automatically failed
    if not resume.experience:
        return ExperienceMatch(
            candidate_experience=[],
            required_experience=required,
            total_experience_months=None,
            matched=None,
            explanation="No experience information found in the resume."
        )

    if unknown_duration:
        return ExperienceMatch(
            candidate_experience=candidate_experience,
            required_experience=required,
            total_experience_months=None,
            matched=None,
            explanation="Some experience durations could not be verified."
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
        )
    )


def evaluate_eligibility(
    resume: ResumeData,
    job: JobDescription
) -> EligibilityResult:

    return EligibilityResult(
        education=evaluate_education(resume, job),
        experience=evaluate_experience(resume, job)
    )

def parse_duration_months(duration: str) -> int | None:
    if not duration:
        return None

    text = duration.lower()

    years = re.search(r"(\d+)\s*(?:years?|yrs?)", text)
    months = re.search(r"(\d+)\s*(?:months?|mos?)", text)

    total = 0

    if years:
        total += int(years.group(1)) * 12

    if months:
        total += int(months.group(1))

    if years or months:
        return total

    return None

def parse_minimum_experience_months(
    requirement: str
) -> int | None:

    text = requirement.lower()

    # Examples: 0-2 years, 1-3 years
    range_match = re.search(
        r"(\d+)\s*[-–]\s*(\d+)\s*(years?|yrs?|months?|mos?)",
        text
    )

    if range_match:
        minimum = int(range_match.group(1))
        unit = range_match.group(3)

        return minimum * 12 if unit.startswith(("year", "yr")) else minimum

    # Examples: 2+ years, at least 2 years
    minimum_match = re.search(
        r"(?:at least\s*)?(\d+)\s*\+?\s*(years?|yrs?|months?|mos?)",
        text
    )

    if minimum_match:
        minimum = int(minimum_match.group(1))
        unit = minimum_match.group(2)

        return minimum * 12 if unit.startswith(("year", "yr")) else minimum

    return None
