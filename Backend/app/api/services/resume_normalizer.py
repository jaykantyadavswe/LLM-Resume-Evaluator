from app.api.schemas.resume import ResumeData


SKILL_ALIASES = {
    "frontend-reactjs": "ReactJS",
    "react.js": "ReactJS",
    "reactjs": "ReactJS",
    "restapi": "REST API",
    "reacthooks": "React Hooks",
    "context-api": "Context API",
    "github": "GitHub",
    "git/github": "Git and GitHub",
    "data structure and algorithm": "Data Structures and Algorithms",
    "apidevelopment": "API Development",
    "rest api": "REST API",
    "restful api": "REST API",
    "restful apis": "REST API",
    "rest api development": "REST API",

    "fast api": "FastAPI",
    "llm": "LLMs",
    "large language models": "LLMs",
}


def normalize_skill(skill: str) -> str:
    cleaned = " ".join(skill.strip().split())
    alias = cleaned.lower()

    return SKILL_ALIASES.get(alias, cleaned)


def normalize_resume(resume: ResumeData) -> ResumeData:
    normalized_skills = []
    seen = set()

    for skill in resume.skills:
        normalized = normalize_skill(skill)
        key = normalized.lower()

        if key not in seen:
            normalized_skills.append(normalized)
            seen.add(key)

    resume.skills = normalized_skills

    for experience in resume.experience:
        experience.technologies = list(
            dict.fromkeys(
                normalize_skill(skill)
                for skill in experience.technologies
            )
        )

    for project in resume.projects:
        project.technologies = list(
            dict.fromkeys(
                normalize_skill(skill)
                for skill in project.technologies
            )
        )

    return resume
