from app.api.schemas.resume import ResumeData
from app.api.schemas.job_description import JobDescription
from app.api.services.matching_engine import match_resume_with_job
from app.api.services.eligibility_evaluator import evaluate_eligibility
from app.api.schemas.evaluation import OverallEvaluation, ScoreBreakdown


def evaluate_candidate(
    resume: ResumeData,
    job: JobDescription
) -> OverallEvaluation:

    skill_result = match_resume_with_job(resume, job)

    eligibility_result = evaluate_eligibility(resume, job)

    skill_score = skill_result.skill_match_score

    education_status = eligibility_result.education.matched
    experience_status = eligibility_result.experience.matched

    unverified_criteria = []

    if education_status is None:
        unverified_criteria.append("Education")

    if experience_status is None:
        unverified_criteria.append("Experience")

    # Initial scoring weights
    weighted_score = skill_score * 0.60
    total_weight = 0.60

    if education_status is not None:
        weighted_score += (100 if education_status else 0) * 0.20
        total_weight += 0.20

    if experience_status is not None:
        weighted_score += (100 if experience_status else 0) * 0.20
        total_weight += 0.20

    overall_score = round(weighted_score / total_weight, 2)

    score_status = (
        "provisional"
        if unverified_criteria
        else "complete"
    )


    score_breakdown = ScoreBreakdown(
        skill_score=skill_score,
        skill_weight=round((0.60 / total_weight) * 100, 2),

        education_score=(
            100 if education_status is True
            else 0 if education_status is False
            else None
        ),
        education_weight=(
            round((0.20 / total_weight) * 100, 2)
            if education_status is not None
            else 0
        ),

        experience_score=(
            100 if experience_status is True
            else 0 if experience_status is False
            else None
        ),
        experience_weight=(
            round((0.20 / total_weight) * 100, 2)
            if experience_status is not None
            else 0
        )
    )


    if overall_score >= 80:
        recommendation = "Strong Match"
    elif overall_score >= 60:
        recommendation = "Moderate Match"
    else:
        recommendation = "Low Match"

    summary = (
        f"Candidate achieved a skill match score of {skill_score}%. "
        f"Education status: {eligibility_result.education.matched}. "
        f"Experience status: {eligibility_result.experience.matched}."
    )


    return OverallEvaluation(
        job_title=job.job_title,
        company=job.company,
        skill_match=skill_result,
        eligibility=eligibility_result,
        overall_score=overall_score,
        recommendation=recommendation,
        summary=summary,
        score_status=score_status,
        unverified_criteria=unverified_criteria,
        score_breakdown=score_breakdown,
    )