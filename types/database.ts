export type ApplicationStatus =
  | "NEW"
  | "UNDER_REVIEW"
  | "SHORTLISTED"
  | "INTERVIEW_SCHEDULED"
  | "ACCEPTED"
  | "REJECTED"
  | "WITHDRAWN";

export type AdminRole = "ADMIN" | "SUPER_ADMIN";

export interface Application {
  id: string;
  application_number: string;
  full_name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  college_name: string;
  degree: string;
  branch: string;
  current_year_of_study: string;
  graduation_year: number;
  linkedin_url: string | null;
  github_url: string | null;
  portfolio_url: string | null;
  preferred_domain: string;
  secondary_domain: string | null;
  skills: string[];
  tools_used: string | null;
  experience: string;
  motivation: string;
  learning_goals: string;
  weekly_availability: number;
  availability_start: string;
  declaration_accepted: boolean;
  status: ApplicationStatus;
  created_at: string;
  updated_at: string;
}

export interface ApplicationReview {
  id: string;
  application_id: string;
  reviewer_id: string;
  rating: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminProfile {
  id: string;
  full_name: string;
  role: AdminRole;
  created_at: string;
}

export interface ApplicationEvent {
  id: string;
  application_id: string;
  changed_by: string | null;
  old_status: ApplicationStatus | null;
  new_status: ApplicationStatus;
  remarks: string | null;
  created_at: string;
}
