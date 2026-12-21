
export interface ResumeFile {
  file: File;
}

export interface EvaluationRequest {
  resume: File;
  job_description: string;
}


export interface EvidenceRecord {
  evidence_source: string;
  evidence_details: string;
}

export interface SkillEvidence {
  skill: string;
  matched: boolean;
  evidence: EvidenceRecord[];
}

export interface AlternativeSkillMatch {
  group_name: string;
  alternatives: string[];
  matched: boolean;
  matched_skill: string | null;
  evidence_source: string | null;
  evidence_details: string | null;
  priority: "required" | "preferred";
}

export interface SkillMatchResult {
  matched_required_skills: string[];
  not_evidenced_required_skills: string[];
  matched_preferred_skills: string[];
  not_evidenced_preferred_skills: string[];

  matched_alternative_groups: AlternativeSkillMatch[];
  not_evidenced_alternative_groups: string[];
  not_evidenced_required_alternative_groups: string[];
  not_evidenced_preferred_alternative_groups: string[];

  required_coverage: number | null;
  preferred_coverage: number | null;
  skill_match_score: number | null;

  skill_evidence: SkillEvidence[];
}

export interface EducationMatch {
  matched: boolean | null;
  candidate_qualification: string[];
  required_qualification: string[];
  explanation: string;
}

export interface ExperienceMatch {
  candidate_experience: string[];
  required_experience: string | null;
  total_experience_months: number | null;
  matched: boolean | null;
  explanation: string;
}

export interface EligibilityResult {
  education: EducationMatch;
  experience: ExperienceMatch;
}

export interface ScoreBreakdown {
  skill_score: number;
  skill_weight: number;
  education_score: number | null;
  education_weight: number;
  experience_score: number | null;
  experience_weight: number;
}

export interface OverallEvaluation {
  job_title: string | null;
  company: string | null;

  skill_match: SkillMatchResult;
  eligibility: EligibilityResult;

  overall_score: number;
  recommendation: string;
  score_status: string;
  unverified_criteria: string[];
  summary: string;
  score_breakdown: ScoreBreakdown;
}

export interface EvaluationResponse {
  filename: string;
  evaluation: OverallEvaluation;
  status: string;
}
