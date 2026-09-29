import { pgTable, serial, text, timestamp, integer } from 'drizzle-orm/pg-core';

// Users table (maps to Firebase Auth UID)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  username: text('username'),
  firstName: text('first_name'),
  lastName: text('last_name'),
  contact: text('contact'),
  birthdate: text('birthdate'),
  passwordHash: text('password_hash'),
  displayName: text('display_name'),
  photoURL: text('photo_url'),
  role: text('role').default('user').notNull(), // 'user' or 'admin'
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// User Profiles table for saving default personal info, links, education & experience
export const userProfiles = pgTable('user_profiles', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull().unique().references(() => users.uid),
  fullName: text('full_name'),
  email: text('email'),
  phone: text('phone'),
  location: text('location'),
  linkedIn: text('linkedin'),
  github: text('github'),
  portfolio: text('portfolio'),
  headline: text('headline'),
  bioSummary: text('bio_summary'),
  educationHistory: text('education_history'), // JSON stringified array
  workHistory: text('work_history'), // JSON stringified array
  skillsList: text('skills_list'), // JSON stringified array
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Resumes table
export const resumes = pgTable('resumes', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.uid),
  title: text('title').notNull(),
  targetJob: text('target_job').notNull(),
  jobDescription: text('job_description'),
  templateId: text('template_id').default('modern').notNull(),
  personalInfo: text('personal_info').notNull(), // JSON stringified
  summary: text('summary').notNull(),
  skills: text('skills').notNull(), // JSON stringified array of categories or strings
  workExperience: text('work_experience').notNull(), // JSON stringified array
  education: text('education').notNull(), // JSON stringified array
  projects: text('projects'), // JSON stringified array
  certifications: text('certifications'), // JSON stringified array
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Resume Versions table for tracking version history, comparisons, and restores
export const resumeVersions = pgTable('resume_versions', {
  id: serial('id').primaryKey(),
  resumeId: integer('resume_id').notNull().references(() => resumes.id),
  userId: text('user_id').notNull().references(() => users.uid),
  versionNumber: integer('version_number').notNull(),
  versionName: text('version_name').notNull(),
  snapshot: text('snapshot').notNull(), // Full JSON serialized ResumeData
  changelog: text('changelog'),
  createdAt: timestamp('created_at').defaultNow(),
});
