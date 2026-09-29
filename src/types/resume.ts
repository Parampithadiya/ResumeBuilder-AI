export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedIn?: string;
  github?: string;
  portfolio?: string;
}

export interface WorkExperienceItem {
  id: string;
  company: string;
  position: string;
  location?: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bulletPoints: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  location?: string;
  startDate: string;
  endDate: string;
  current?: boolean;
  gpa?: string;
  honors?: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  link?: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issueDate?: string;
  credentialUrl?: string;
}

export type ResumeTemplateId =
  | 'modern'
  | 'executive'
  | 'tech'
  | 'compact'
  | 'functional'
  | 'combination'
  | 'minimalist'
  | 'nordic'
  | 'corporate'
  | 'creative'
  | 'academic';

export interface ResumeData {
  id?: number;
  userId?: string;
  title: string;
  targetJob: string;
  jobDescription?: string;
  templateId: ResumeTemplateId;
  personalInfo: PersonalInfo;
  summary: string;
  skills: {
    technical: string[];
    soft: string[];
    tools: string[];
  };
  workExperience: WorkExperienceItem[];
  education: EducationItem[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ResumeVersionItem {
  id: number;
  resumeId: number;
  userId: string;
  versionNumber: number;
  versionName: string;
  snapshot: ResumeData;
  changelog?: string;
  createdAt: string;
}

export interface UserProfileData {
  id?: number;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedIn: string;
  github: string;
  portfolio: string;
  headline: string;
  bioSummary: string;
  educationHistory: EducationItem[];
  workHistory: WorkExperienceItem[];
  skillsList: string[];
  updatedAt?: string;
}
