export const FELLOWSHIP_DOMAINS = [
  "Artificial Intelligence & Automation",
  "Software & Product Development",
  "Data & Research",
  "UI/UX & Digital Experience",
  "Cloud & Technology",
  "Innovation & Business Development",
] as const;

export const STUDY_YEAR_OPTIONS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "5th Year",
  "Postgraduate",
  "Graduated",
] as const;

export const WEEKLY_AVAILABILITY_OPTIONS = [
  { label: "5 hours / week", value: 5 },
  { label: "10 hours / week", value: 10 },
  { label: "15 hours / week", value: 15 },
  { label: "20 hours / week", value: 20 },
  { label: "25+ hours / week", value: 25 },
] as const;

export const START_AVAILABILITY_OPTIONS = [
  "Immediately",
  "Within 2 weeks",
  "Within 1 month",
  "Next academic break",
  "Flexible",
] as const;

export const SUGGESTED_SKILLS = [
  "Python",
  "TypeScript / JavaScript",
  "React / Next.js",
  "Node.js",
  "AI / Prompt Engineering",
  "Automation & APIs",
  "Data Analysis",
  "SQL / Databases",
  "UI/UX Design",
  "Figma",
  "Cloud / DevOps",
  "Product Research",
] as const;

export interface ApplicationFormValues {
  // Step 1 — Personal Information
  full_name: string;
  email: string;
  phone: string;
  city: string;
  state: string;

  // Step 2 — Education
  college_name: string;
  degree: string;
  branch: string;
  current_year_of_study: string;
  graduation_year: string;

  // Step 3 — Skills & Interests
  preferred_domain: string;
  secondary_domain: string;
  skills: string[];
  tools_used: string;
  experience: string;
  linkedin_url: string;
  github_url: string;
  portfolio_url: string;

  // Step 4 — Motivation & Availability
  motivation: string;
  learning_goals: string;
  weekly_availability: string;
  availability_start: string;
  declaration_accepted: boolean;
}

export const INITIAL_FORM_VALUES: ApplicationFormValues = {
  full_name: "",
  email: "",
  phone: "",
  city: "",
  state: "",
  college_name: "",
  degree: "",
  branch: "",
  current_year_of_study: "",
  graduation_year: "",
  preferred_domain: "",
  secondary_domain: "",
  skills: [],
  tools_used: "",
  experience: "",
  linkedin_url: "",
  github_url: "",
  portfolio_url: "",
  motivation: "",
  learning_goals: "",
  weekly_availability: "",
  availability_start: "",
  declaration_accepted: false,
};

export type FormFieldErrors = Partial<Record<keyof ApplicationFormValues, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

export function sanitizeText(value: unknown, maxLength = 2000): string {
  if (typeof value !== "string") return "";
  return value.replace(/\0/g, "").trim().slice(0, maxLength);
}

export function sanitizeOptionalUrl(value: unknown): string | null {
  const cleaned = sanitizeText(value, 500);
  if (!cleaned) return null;
  return cleaned;
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateStep(
  step: 1 | 2 | 3 | 4,
  values: ApplicationFormValues
): FormFieldErrors {
  const errors: FormFieldErrors = {};

  if (step === 1) {
    if (!values.full_name.trim()) {
      errors.full_name = "Full name is required.";
    } else if (values.full_name.trim().length < 2) {
      errors.full_name = "Please enter your full name.";
    }

    const email = values.email.trim();
    if (!email) {
      errors.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(email)) {
      errors.email = "Please enter a valid email address.";
    }

    const phone = values.phone.trim();
    if (!phone) {
      errors.phone = "Phone number with country code is required.";
    } else if (!PHONE_REGEX.test(phone)) {
      errors.phone =
        "Please enter a valid phone number including country code (e.g. +91 9876543210).";
    }

    if (!values.city.trim()) {
      errors.city = "City is required.";
    }

    if (!values.state.trim()) {
      errors.state = "State is required.";
    }
  }

  if (step === 2) {
    if (!values.college_name.trim()) {
      errors.college_name = "College or university name is required.";
    }

    if (!values.degree.trim()) {
      errors.degree = "Degree is required.";
    }

    if (!values.branch.trim()) {
      errors.branch = "Branch or specialisation is required.";
    }

    if (!values.current_year_of_study.trim()) {
      errors.current_year_of_study = "Current year of study is required.";
    }

    const gradYear = Number(values.graduation_year);
    if (!values.graduation_year.trim()) {
      errors.graduation_year = "Expected graduation year is required.";
    } else if (!Number.isInteger(gradYear) || gradYear < 1990 || gradYear > 2100) {
      errors.graduation_year = "Enter a valid graduation year (1990–2100).";
    }
  }

  if (step === 3) {
    if (!values.preferred_domain.trim()) {
      errors.preferred_domain = "Please select a primary fellowship domain.";
    } else if (
      !(FELLOWSHIP_DOMAINS as readonly string[]).includes(
        values.preferred_domain.trim()
      )
    ) {
      errors.preferred_domain = "Please select a valid fellowship domain.";
    }

    if (
      values.secondary_domain.trim() &&
      values.secondary_domain.trim() === values.preferred_domain.trim()
    ) {
      errors.secondary_domain =
        "Secondary domain should be different from your primary domain.";
    }

    if (values.skills.length === 0) {
      errors.skills = "Please select or add at least one technical skill.";
    }

    if (values.linkedin_url.trim() && !isValidHttpUrl(values.linkedin_url.trim())) {
      errors.linkedin_url = "Enter a valid URL starting with https:// or http://.";
    }

    if (values.github_url.trim() && !isValidHttpUrl(values.github_url.trim())) {
      errors.github_url = "Enter a valid URL starting with https:// or http://.";
    }

    if (
      values.portfolio_url.trim() &&
      !isValidHttpUrl(values.portfolio_url.trim())
    ) {
      errors.portfolio_url = "Enter a valid URL starting with https:// or http://.";
    }
  }

  if (step === 4) {
    if (!values.motivation.trim()) {
      errors.motivation = "Please share why you want to join this fellowship.";
    } else if (values.motivation.trim().length < 20) {
      errors.motivation = "Please provide at least 20 characters.";
    }

    if (!values.learning_goals.trim()) {
      errors.learning_goals = "Please share what you would like to learn or build.";
    } else if (values.learning_goals.trim().length < 20) {
      errors.learning_goals = "Please provide at least 20 characters.";
    }

    const hours = Number(values.weekly_availability);
    if (!values.weekly_availability.trim()) {
      errors.weekly_availability = "Please select your weekly availability.";
    } else if (!Number.isInteger(hours) || hours < 1 || hours > 168) {
      errors.weekly_availability = "Please select a valid weekly commitment.";
    }

    if (!values.availability_start.trim()) {
      errors.availability_start = "Please indicate when you can start.";
    }

    if (!values.declaration_accepted) {
      errors.declaration_accepted =
        "You must confirm the declaration before submitting.";
    }
  }

  return errors;
}

export function validateAllSteps(values: ApplicationFormValues): FormFieldErrors {
  return {
    ...validateStep(1, values),
    ...validateStep(2, values),
    ...validateStep(3, values),
    ...validateStep(4, values),
  };
}
