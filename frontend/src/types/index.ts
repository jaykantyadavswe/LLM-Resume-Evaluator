
export interface ResumeFile {
  file: File;
}

export interface EvaluationRequest {
  resume: File;
  job_description: string;
}

export interface HealthResponse {
  status: string;
}

export interface ResumeEducation {
  institution: string | null;
  degree: string | null;
  field_of_study: string | null;
  graduation_year: string | null;
  grade: string | null;
}

export interface ResumeExperience {
  company: string | null;
  role: string | null;
  employment_type: string | null;
  location: string | null;
  start_date: string | null;
  end_date: string | null;
  duration: string | null;
  responsibilities: string[];
  technologies: string[];
}

export interface ResumeProject {
  name: string | null;
  description: string | null;
  technologies: string[];
}

export interface ResumeCertification {
  name: string | null;
  issuer: string | null;
  date: string | null;
}

export interface ResumeData {
  personal_info: {
    name: string | null;
    email: string | null;
    phone: string | null;
    location: string | null;
    linkedin: string | null;
    github: string | null;
    leetcode: string | null;
    portfolio: string | null;
  };
  summary: string | null;
  education: ResumeEducation[];
  experience: ResumeExperience[];
  skills: string[];
  projects: ResumeProject[];
  certifications: ResumeCertification[];
}

export interface ResumeUploadResponse {
  filename: string;
  file_size: number;
  extracted_characters: number;
  extracted_text: string;
  resume_data: ResumeData;
  status: string;
}

export interface JobAlternativeSkillGroup {
  group_name: string;
  alternatives: string[];
  priority: "required" | "preferred";
}

export interface JobDescription {
  job_title: string | null;
  company: string | null;
  job_type: string | null;
  location: string | null;
  required_skills: string[];
  preferred_skills: string[];
  alternative_skill_groups: JobAlternativeSkillGroup[];
  responsibilities: string[];
  qualifications: string[];
  experience_required: string | null;
}

export interface JobDescriptionResponse {
  job_description: JobDescription;
  status: string;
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
  id: string;
  filename: string;
  evaluation: OverallEvaluation;
  status: string;
  created_at: string;
}

export interface UserAccount {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
}

export interface AuthResponse {
  user: UserAccount;
}

export interface EvaluationHistoryItem {
  id: string;
  filename: string;
  job_title: string | null;
  company: string | null;
  overall_score: number;
  recommendation: string;
  score_status: string;
  created_at: string;
}

export interface EvaluationHistoryDetail extends EvaluationHistoryItem {
  evaluation: OverallEvaluation;
}

export interface EvaluationHistoryPage {
  items: EvaluationHistoryItem[];
  total: number;
  limit: number;
  offset: number;
}

export interface DailyEvaluationCount {
  day: string;
  count: number;
}

export interface UsageSummary {
  total_evaluations: number;
  evaluations_this_month: number;
  average_match_score: number | null;
  strong_matches: number;
  moderate_matches: number;
  low_matches: number;
  recent_activity: DailyEvaluationCount[];
}
