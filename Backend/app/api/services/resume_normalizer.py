
from app.api.schemas.resume import ResumeData


SKILL_ALIASES = {
    # React
    "frontend-reactjs": "ReactJS",
    "react.js": "ReactJS",
    "reactjs": "ReactJS",
    "react hooks": "React Hooks",
    "reacthooks": "React Hooks",
    "context-api": "Context API",

    # REST API
    "restapi": "REST API",
    "rest api": "REST API",
    "restful api": "REST API",
    "restful apis": "REST API",
    "rest api development": "REST API",

    # Git
    "github": "GitHub",

    # DSA
    "data structure and algorithm": "Data Structures and Algorithms",
    "data structures and algorithms": "Data Structures and Algorithms",

    # API
    "apidevelopment": "API Development",

    # Backend
    "fast api": "FastAPI",

    # AI / LLM
    "llm": "LLMs",
    "large language model": "LLMs",
    "large language models": "LLMs",

     # JavaScript
    "javascript (es6+)": "JavaScript",
    "javascript es6+": "JavaScript",

    # HTML
    "html5": "HTML",

    # CSS
    "css3": "CSS",

    # React
    "frontend-reactjs": "React",
    "react.js": "React",
    "reactjs": "React",
    "react 19": "React",
}


def normalize_skill(skill: str) -> str:

    if not isinstance(skill, str):
        return ""

    cleaned = " ".join(skill.strip().split())

    if not cleaned:
        return ""

    alias = cleaned.lower()

    return SKILL_ALIASES.get(alias, cleaned)


def normalize_resume(resume: ResumeData) -> ResumeData:

    # General skills
    normalized_skills = []
    seen = set()

    for skill in resume.skills:

        normalized = normalize_skill(skill)

        if not normalized:
            continue

        key = normalized.lower()

        if key not in seen:
            normalized_skills.append(normalized)
            seen.add(key)

    resume.skills = normalized_skills

    # Experience technologies
    for experience in resume.experience:

        normalized = [
            normalize_skill(skill)
            for skill in experience.technologies
        ]

        experience.technologies = list(
            dict.fromkeys(
                skill for skill in normalized if skill
            )
        )

    # Project technologies
    for project in resume.projects:

        normalized = [
            normalize_skill(skill)
            for skill in project.technologies
        ]

        project.technologies = list(
            dict.fromkeys(
                skill for skill in normalized if skill
            )
        )

    return resume
