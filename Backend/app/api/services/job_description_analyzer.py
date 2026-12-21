import json
import os

from dotenv import load_dotenv
from groq import Groq

from app.api.schemas.job_description import JobDescription
from app.api.services.resume_normalizer import normalize_skill

load_dotenv()

api_key = os.getenv("GROQ_API_KEY")
model_name = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")

if not api_key:
    raise RuntimeError("GROQ_API_KEY is missing.")

client = Groq(api_key=api_key)


def analyze_job_description(description: str) -> JobDescription:
    if not description.strip():
        raise ValueError("Job description cannot be empty.")

    schema = JobDescription.model_json_schema()

    system_prompt = """
        You are an expert job description information extraction system.

        Extract structured information from the provided job description.

        Rules:
        1. Extract only information explicitly stated.
        2. Never invent company details or requirements.
        3. Use null for missing optional fields.
        4. Use empty lists when information is unavailable.
        5. Extract skills as individual technical skill names.
        6. Remove descriptive words such as "strong", "basic knowledge of",
            "understanding of", and "experience with".
        7. Split combined skills into separate items when appropriate.
        8. Do not convert responsibilities into skills unless a technology
            or technical competency is explicitly mentioned.
        9. Keep mandatory and preferred skills separate.
        10. Identify alternative requirements expressed using words or
            phrases such as "or", "either", "one of", and "such as".
        11. Put alternative technologies in alternative_skill_groups.
        12. Do not put the same alternative technologies in required_skills
            as independent mandatory requirements.
        13. Do not create alternative groups for requirements connected
            by "and", because those may require all listed skills.
        14. Keep group names meaningful, such as "Backend Framework".
        15. Normalize nothing yourself; preserve recognizable skill names.
        16. Do not include Markdown or explanations outside JSON.

        17. If two or more technologies are connected by "or",
            "either ... or", or "one of", treat them as alternatives
            when they satisfy the same technical requirement.

        18. Example: "FastAPI or Flask" must produce:
            "required_skills": [],
            "alternative_skill_groups": [
                {
                    "group_name": "Backend Framework",
                    "alternatives": ["FastAPI", "Flask"]
                }
            ]

        19. Example: "Python and SQL" means both are required.
            Keep them as separate required_skills.

        20. Never discard an alternative technology merely because
            another technology appears first.


ALTERNATIVE SKILL GROUP PRIORITY RULES:

1. Every alternative skill group must have a priority field.

2. Set priority to "required" when the job description explicitly
   makes the group a mandatory requirement.

3. Set priority to "preferred" when the group is described as
   preferred, desirable, a plus, or nice to have.

4. Examples:
   - "Experience with FastAPI or Flask is required."
     -> group_name: "Backend Framework"
     -> alternatives: ["FastAPI", "Flask"]
     -> priority: "required"

   - "AWS or Azure experience is a plus."
     -> group_name: "Cloud Platform"
     -> alternatives: ["AWS", "Azure"]
     -> priority: "preferred"

5. Do not classify a group as required merely because it appears
   under a general technical skills section.

6. Do not duplicate alternative skills in required_skills or
   preferred_skills.

7. If the description does not establish whether an alternative
   group is required or preferred, do not guess. Exclude it from
   alternative_skill_groups.


    """

    user_prompt = f"""
        Extract structured information from this job description.

        Expected JSON schema:
        {json.dumps(schema, indent=2)}

        <job_description>
        {description}
        </job_description>
    """

    response = client.chat.completions.create(
        model=model_name,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        response_format={"type": "json_object"},
        temperature=0.1,
        max_tokens=3000,
    )

    result = response.choices[0].message.content

    if not result:
        raise ValueError("LLM returned an empty response.")

    try:
        job_data = JobDescription.model_validate_json(result)
    except ValueError as error:
        raise ValueError(
            f"Could not validate job description data: {error}"
        ) from error

    job_data.required_skills = list(
        dict.fromkeys(
            normalize_skill(skill)
            for skill in job_data.required_skills
        )
    )

    job_data.preferred_skills = list(
        dict.fromkeys(
            normalize_skill(skill)
            for skill in job_data.preferred_skills
        )
    )

    return job_data
