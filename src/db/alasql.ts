import alasql from 'alasql';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { ResumeData, ResumeVersionItem, UserProfileData } from '../types/resume.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'resumecraft_alasql.json');

// Type-safe helper for running alasql queries
export function sqlQuery<T = any>(query: string, params?: any[]): T {
  return (alasql as any)(query, params);
}

export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password + '_salt_resumecraft_2026').digest('hex');
}

export function shouldUseAlaSql(): boolean {
  return !process.env.SQL_HOST || process.env.USE_ALASQL === 'true' || process.env.SQL_HOST.trim() === '';
}

let isInitialized = false;

// Persist tables to JSON file for survival across server restarts
function saveAlaSqlToDisk() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const dump = {
      users: sqlQuery<any[]>('SELECT * FROM users') || [],
      user_profiles: sqlQuery<any[]>('SELECT * FROM user_profiles') || [],
      resumes: sqlQuery<any[]>('SELECT * FROM resumes') || [],
      resume_versions: sqlQuery<any[]>('SELECT * FROM resume_versions') || [],
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(dump, null, 2), 'utf-8');
  } catch (err) {
    console.warn('[AlaSQL] Note: Could not save database to disk:', err);
  }
}

// Load tables from disk
function loadAlaSqlFromDisk(): boolean {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const data = JSON.parse(raw);
      if (data && typeof data === 'object') {
        if (Array.isArray(data.users)) {
          sqlQuery('DELETE FROM users');
          data.users.forEach((u: any) => sqlQuery('INSERT INTO users VALUES ?', [u]));
        }
        if (Array.isArray(data.user_profiles)) {
          sqlQuery('DELETE FROM user_profiles');
          data.user_profiles.forEach((p: any) => sqlQuery('INSERT INTO user_profiles VALUES ?', [p]));
        }
        if (Array.isArray(data.resumes)) {
          sqlQuery('DELETE FROM resumes');
          data.resumes.forEach((r: any) => sqlQuery('INSERT INTO resumes VALUES ?', [r]));
        }
        if (Array.isArray(data.resume_versions)) {
          sqlQuery('DELETE FROM resume_versions');
          data.resume_versions.forEach((v: any) => sqlQuery('INSERT INTO resume_versions VALUES ?', [v]));
        }
        console.log('[AlaSQL] Successfully restored local database from', DATA_FILE);
        return true;
      }
    }
  } catch (err) {
    console.warn('[AlaSQL] Note: Could not load existing disk database:', err);
  }
  return false;
}

export function initAlaSql() {
  if (isInitialized) return;

  try {
    // 1. Create tables
    sqlQuery(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT,
        uid STRING,
        email STRING,
        username STRING,
        first_name STRING,
        last_name STRING,
        contact STRING,
        birthdate STRING,
        password_hash STRING,
        display_name STRING,
        photo_url STRING,
        role STRING,
        created_at STRING,
        updated_at STRING
      );
    `);

    sqlQuery(`
      CREATE TABLE IF NOT EXISTS user_profiles (
        id INT AUTO_INCREMENT,
        user_id STRING,
        full_name STRING,
        email STRING,
        phone STRING,
        location STRING,
        linkedin STRING,
        github STRING,
        portfolio STRING,
        headline STRING,
        bio_summary STRING,
        education_history STRING,
        work_history STRING,
        skills_list STRING,
        updated_at STRING
      );
    `);

    sqlQuery(`
      CREATE TABLE IF NOT EXISTS resumes (
        id INT AUTO_INCREMENT,
        user_id STRING,
        title STRING,
        target_job STRING,
        job_description STRING,
        template_id STRING,
        personal_info STRING,
        summary STRING,
        skills STRING,
        work_experience STRING,
        education STRING,
        projects STRING,
        certifications STRING,
        created_at STRING,
        updated_at STRING
      );
    `);

    sqlQuery(`
      CREATE TABLE IF NOT EXISTS resume_versions (
        id INT AUTO_INCREMENT,
        resume_id INT,
        user_id STRING,
        version_number INT,
        version_name STRING,
        snapshot STRING,
        changelog STRING,
        created_at STRING
      );
    `);

    // Try loading saved data from disk
    loadAlaSqlFromDisk();

    // Check if demo users exist; if not, seed them
    const existingUsers = sqlQuery<any[]>('SELECT * FROM users');
    if (!existingUsers || existingUsers.length === 0) {
      const now = new Date().toISOString();
      const adminHash = hashPassword('admin123');
      const alexHash = hashPassword('password123');

      sqlQuery('INSERT INTO users VALUES ?', [{
        id: 1,
        uid: 'demo-admin-uid',
        email: 'admin@resumecraft.ai',
        username: 'admin',
        first_name: 'System',
        last_name: 'Administrator',
        contact: '+1 (555) 019-2834',
        birthdate: '1990-01-01',
        password_hash: adminHash,
        display_name: 'Administrator (Demo)',
        photo_url: null,
        role: 'admin',
        created_at: now,
        updated_at: now,
      }]);

      sqlQuery('INSERT INTO users VALUES ?', [{
        id: 2,
        uid: 'demo-user-uid',
        email: 'alex@example.com',
        username: 'alex',
        first_name: 'Alex',
        last_name: 'Vance',
        contact: '+1 (555) 349-2049',
        birthdate: '1994-05-18',
        password_hash: alexHash,
        display_name: 'Alex Vance (Candidate)',
        photo_url: null,
        role: 'user',
        created_at: now,
        updated_at: now,
      }]);

      // Seed candidate profile
      sqlQuery('INSERT INTO user_profiles VALUES ?', [{
        id: 1,
        user_id: 'demo-user-uid',
        full_name: 'Alex Vance',
        email: 'alex@example.com',
        phone: '+1 (555) 349-2049',
        location: 'San Francisco, CA',
        linkedin: 'linkedin.com/in/alexvance',
        github: 'github.com/alexvance',
        portfolio: 'alexvance.dev',
        headline: 'Senior Full-Stack Engineer',
        bio_summary: 'Passionate software engineer with 6+ years of experience designing robust web services and distributed systems.',
        education_history: JSON.stringify([
          {
            institution: 'University of California, Berkeley',
            degree: 'Bachelor of Science',
            fieldOfStudy: 'Computer Science',
            startDate: '2014',
            endDate: '2018',
            gpa: '3.8',
          }
        ]),
        work_history: JSON.stringify([
          {
            company: 'TechFlow Systems',
            position: 'Senior Software Engineer',
            startDate: '2021',
            endDate: 'Present',
            current: true,
            bulletPoints: [
              'Architected high-throughput microservices processing over 12M daily transactions.',
              'Instituted automated CI/CD pipelines reducing deployment friction by 45%.'
            ]
          }
        ]),
        skills_list: JSON.stringify(['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Docker', 'AWS']),
        updated_at: now,
      }]);

      saveAlaSqlToDisk();
      console.log('[AlaSQL] Seeded default administrator and candidate demo accounts.');
    }

    isInitialized = true;
    console.log('[AlaSQL] Local embedded database ready. Zero external configuration required.');
  } catch (err) {
    console.error('[AlaSQL] Initialization error:', err);
  }
}

// Ensure initialized on module import
initAlaSql();

// -------------------------------------------------------------
// AlaSQL Database Methods
// -------------------------------------------------------------

export const alasqlDb = {
  // Users
  getUserByUid(uid: string) {
    initAlaSql();
    const rows = sqlQuery<any[]>('SELECT * FROM users WHERE uid = ?', [uid]);
    return rows && rows.length > 0 ? rows[0] : null;
  },

  getUserByEmail(email: string) {
    initAlaSql();
    const rows = sqlQuery<any[]>('SELECT * FROM users WHERE LOWER(email) = ?', [email.toLowerCase().trim()]);
    return rows && rows.length > 0 ? rows[0] : null;
  },

  getUserByUsername(username: string) {
    initAlaSql();
    const rows = sqlQuery<any[]>('SELECT * FROM users WHERE LOWER(username) = ?', [username.toLowerCase().trim()]);
    return rows && rows.length > 0 ? rows[0] : null;
  },

  isUsernameTaken(username: string, excludeUid?: string) {
    initAlaSql();
    const trimmed = username.toLowerCase().trim();
    const rows = sqlQuery<any[]>('SELECT * FROM users WHERE LOWER(username) = ?', [trimmed]);
    if (!rows || rows.length === 0) return false;
    if (excludeUid) {
      return rows.some((r: any) => r.uid !== excludeUid);
    }
    return true;
  },

  getOrCreateUser(
    uid: string,
    email: string,
    displayName?: string,
    photoURL?: string,
    forcedRole?: 'user' | 'admin',
    extraProfile?: {
      username?: string;
      firstName?: string;
      lastName?: string;
      contact?: string;
      birthdate?: string;
    }
  ) {
    initAlaSql();
    const existing = alasqlDb.getUserByUid(uid);
    const now = new Date().toISOString();
    const isAdminEmail = email.toLowerCase() === 'admin@resumecraft.ai';
    const roleToAssign = forcedRole || (isAdminEmail ? 'admin' : 'user');

    if (existing) {
      const newRole = forcedRole || (isAdminEmail ? 'admin' : existing.role);
      sqlQuery(`
        UPDATE users SET
          display_name = ?,
          photo_url = ?,
          username = ?,
          first_name = ?,
          last_name = ?,
          contact = ?,
          birthdate = ?,
          role = ?,
          updated_at = ?
        WHERE uid = ?
      `, [
        displayName || existing.display_name,
        photoURL || existing.photo_url,
        extraProfile?.username || existing.username,
        extraProfile?.firstName || existing.first_name,
        extraProfile?.lastName || existing.last_name,
        extraProfile?.contact || existing.contact,
        extraProfile?.birthdate || existing.birthdate,
        newRole,
        now,
        uid
      ]);
      saveAlaSqlToDisk();
      return alasqlDb.getUserByUid(uid);
    }

    const allUsers = sqlQuery<any[]>('SELECT * FROM users') || [];
    const newId = allUsers.length > 0 ? Math.max(...allUsers.map((u: any) => u.id || 0)) + 1 : 1;

    const newUser = {
      id: newId,
      uid,
      email,
      username: extraProfile?.username || null,
      first_name: extraProfile?.firstName || null,
      last_name: extraProfile?.lastName || null,
      contact: extraProfile?.contact || null,
      birthdate: extraProfile?.birthdate || null,
      password_hash: null,
      display_name: displayName || null,
      displayName: displayName || null,
      photo_url: photoURL || null,
      role: roleToAssign,
      created_at: now,
      updated_at: now,
    };

    sqlQuery('INSERT INTO users VALUES ?', [newUser]);
    saveAlaSqlToDisk();
    return newUser;
  },

  registerUser(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    username: string;
    contact: string;
    birthdate: string;
    role?: 'user' | 'admin';
  }) {
    initAlaSql();
    const normalizedEmail = data.email.trim().toLowerCase();
    const normalizedUsername = data.username.trim().toLowerCase();

    // Check duplicates
    if (alasqlDb.getUserByEmail(normalizedEmail)) {
      throw new Error(`An account with email "${data.email}" is already registered. Please log in.`);
    }
    if (alasqlDb.isUsernameTaken(normalizedUsername)) {
      throw new Error(`The username "${data.username}" is already taken. Please choose another.`);
    }

    const allUsers = sqlQuery<any[]>('SELECT * FROM users') || [];
    const newId = allUsers.length > 0 ? Math.max(...allUsers.map((u: any) => u.id || 0)) + 1 : 1;
    const uid = 'app-user-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);
    const now = new Date().toISOString();
    const pwdHash = hashPassword(data.password);
    const fullName = `${data.firstName.trim()} ${data.lastName.trim()}`;
    const role = data.role || (normalizedEmail === 'admin@resumecraft.ai' ? 'admin' : 'user');

    const newUser = {
      id: newId,
      uid,
      email: normalizedEmail,
      username: normalizedUsername,
      first_name: data.firstName.trim(),
      last_name: data.lastName.trim(),
      contact: data.contact.trim(),
      birthdate: data.birthdate,
      password_hash: pwdHash,
      display_name: fullName,
      displayName: fullName,
      photo_url: null,
      role,
      created_at: now,
      updated_at: now,
    };

    sqlQuery('INSERT INTO users VALUES ?', [newUser]);

    // Create user profile
    alasqlDb.upsertUserProfile(uid, {
      fullName,
      email: normalizedEmail,
      phone: data.contact.trim(),
    });

    saveAlaSqlToDisk();
    return newUser;
  },

  verifyLogin(identifier: string, password: string) {
    initAlaSql();
    const cleanId = identifier.trim().toLowerCase();
    const hashed = hashPassword(password);

    const rows = sqlQuery<any[]>(
      'SELECT * FROM users WHERE (LOWER(email) = ? OR LOWER(username) = ?)',
      [cleanId, cleanId]
    );

    if (!rows || rows.length === 0) return null;
    const user = rows[0];

    // For demo admin / demo user allow password match or default fallback
    if (
      user.password_hash === hashed ||
      (user.email === 'admin@resumecraft.ai' && (password === 'admin123' || password === 'AdminPassword123!')) ||
      (user.email === 'alex@example.com' && password === 'password123')
    ) {
      return {
        ...user,
        displayName: user.display_name || user.displayName,
      };
    }

    return null;
  },

  getUserRole(uid: string): string {
    initAlaSql();
    const user = alasqlDb.getUserByUid(uid);
    return user?.role || 'user';
  },

  getAllUsersForAdmin(): any[] {
    initAlaSql();
    return sqlQuery<any[]>('SELECT * FROM users ORDER BY id DESC') || [];
  },

  // User Profiles
  getUserProfile(userId: string): UserProfileData | null {
    initAlaSql();
    const rows = sqlQuery<any[]>('SELECT * FROM user_profiles WHERE user_id = ?', [userId]);
    if (!rows || rows.length === 0) return null;
    const r = rows[0];
    return {
      userId,
      fullName: r.full_name || '',
      email: r.email || '',
      phone: r.phone || '',
      location: r.location || '',
      linkedIn: r.linkedin || '',
      github: r.github || '',
      portfolio: r.portfolio || '',
      headline: r.headline || '',
      bioSummary: r.bio_summary || '',
      educationHistory: r.education_history ? JSON.parse(r.education_history) : [],
      workHistory: r.work_history ? JSON.parse(r.work_history) : [],
      skillsList: r.skills_list ? JSON.parse(r.skills_list) : [],
    };
  },

  upsertUserProfile(userId: string, data: Partial<UserProfileData>) {
    initAlaSql();
    const existingRows = sqlQuery<any[]>('SELECT * FROM user_profiles WHERE user_id = ?', [userId]);
    const now = new Date().toISOString();

    if (existingRows && existingRows.length > 0) {
      const current = existingRows[0];
      sqlQuery(`
        UPDATE user_profiles SET
          full_name = ?,
          email = ?,
          phone = ?,
          location = ?,
          linkedin = ?,
          github = ?,
          portfolio = ?,
          headline = ?,
          bio_summary = ?,
          education_history = ?,
          work_history = ?,
          skills_list = ?,
          updated_at = ?
        WHERE user_id = ?
      `, [
        data.fullName !== undefined ? data.fullName : current.full_name,
        data.email !== undefined ? data.email : current.email,
        data.phone !== undefined ? data.phone : current.phone,
        data.location !== undefined ? data.location : current.location,
        data.linkedIn !== undefined ? data.linkedIn : current.linkedin,
        data.github !== undefined ? data.github : current.github,
        data.portfolio !== undefined ? data.portfolio : current.portfolio,
        data.headline !== undefined ? data.headline : current.headline,
        data.bioSummary !== undefined ? data.bioSummary : current.bio_summary,
        data.educationHistory !== undefined ? JSON.stringify(data.educationHistory) : current.education_history,
        data.workHistory !== undefined ? JSON.stringify(data.workHistory) : current.work_history,
        data.skillsList !== undefined ? JSON.stringify(data.skillsList) : current.skills_list,
        now,
        userId
      ]);
    } else {
      const allProfiles = sqlQuery<any[]>('SELECT * FROM user_profiles') || [];
      const newId = allProfiles.length > 0 ? Math.max(...allProfiles.map((p: any) => p.id || 0)) + 1 : 1;

      sqlQuery('INSERT INTO user_profiles VALUES ?', [{
        id: newId,
        user_id: userId,
        full_name: data.fullName || '',
        email: data.email || '',
        phone: data.phone || '',
        location: data.location || '',
        linkedin: data.linkedIn || '',
        github: data.github || '',
        portfolio: data.portfolio || '',
        headline: data.headline || '',
        bio_summary: data.bioSummary || '',
        education_history: data.educationHistory ? JSON.stringify(data.educationHistory) : '[]',
        work_history: data.workHistory ? JSON.stringify(data.workHistory) : '[]',
        skills_list: data.skillsList ? JSON.stringify(data.skillsList) : '[]',
        updated_at: now,
      }]);
    }

    saveAlaSqlToDisk();
    return alasqlDb.getUserProfile(userId);
  },

  // Resumes
  getUserResumes(userId: string): ResumeData[] {
    initAlaSql();
    const rows = sqlQuery<any[]>('SELECT * FROM resumes WHERE user_id = ? ORDER BY id DESC', [userId]) || [];
    return rows.map((r: any) => ({
      id: r.id,
      userId: r.user_id,
      title: r.title,
      targetJob: r.target_job,
      jobDescription: r.job_description || '',
      templateId: r.template_id || 'modern',
      personalInfo: r.personal_info ? JSON.parse(r.personal_info) : {},
      summary: r.summary || '',
      skills: r.skills ? JSON.parse(r.skills) : { technical: [], tools: [], soft: [] },
      workExperience: r.work_experience ? JSON.parse(r.work_experience) : [],
      education: r.education ? JSON.parse(r.education) : [],
      projects: r.projects ? JSON.parse(r.projects) : [],
      certifications: r.certifications ? JSON.parse(r.certifications) : [],
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  },

  getResumeById(id: number, userId: string): ResumeData | null {
    initAlaSql();
    const rows = sqlQuery<any[]>('SELECT * FROM resumes WHERE id = ? AND user_id = ?', [id, userId]);
    if (!rows || rows.length === 0) return null;
    const r = rows[0];
    return {
      id: r.id,
      userId: r.user_id,
      title: r.title,
      targetJob: r.target_job,
      jobDescription: r.job_description || '',
      templateId: r.template_id || 'modern',
      personalInfo: r.personal_info ? JSON.parse(r.personal_info) : {},
      summary: r.summary || '',
      skills: r.skills ? JSON.parse(r.skills) : { technical: [], tools: [], soft: [] },
      workExperience: r.work_experience ? JSON.parse(r.work_experience) : [],
      education: r.education ? JSON.parse(r.education) : [],
      projects: r.projects ? JSON.parse(r.projects) : [],
      certifications: r.certifications ? JSON.parse(r.certifications) : [],
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  },

  createResume(userId: string, data: Omit<ResumeData, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): ResumeData {
    initAlaSql();
    const allResumes = sqlQuery<any[]>('SELECT * FROM resumes') || [];
    const newId = allResumes.length > 0 ? Math.max(...allResumes.map((r: any) => r.id || 0)) + 1 : 1;
    const now = new Date().toISOString();

    const newResume = {
      id: newId,
      user_id: userId,
      title: data.title || `${data.targetJob} Resume`,
      target_job: data.targetJob,
      job_description: data.jobDescription || '',
      template_id: data.templateId || 'modern',
      personal_info: JSON.stringify(data.personalInfo || {}),
      summary: data.summary || '',
      skills: JSON.stringify(data.skills || { technical: [], tools: [], soft: [] }),
      work_experience: JSON.stringify(data.workExperience || []),
      education: JSON.stringify(data.education || []),
      projects: JSON.stringify(data.projects || []),
      certifications: JSON.stringify(data.certifications || []),
      created_at: now,
      updated_at: now,
    };

    sqlQuery('INSERT INTO resumes VALUES ?', [newResume]);
    saveAlaSqlToDisk();

    return {
      id: newId,
      userId,
      title: newResume.title,
      targetJob: newResume.target_job,
      jobDescription: newResume.job_description,
      templateId: (newResume.template_id as ResumeData['templateId']) || 'modern',
      personalInfo: data.personalInfo,
      summary: data.summary,
      skills: data.skills,
      workExperience: data.workExperience,
      education: data.education,
      projects: data.projects,
      certifications: data.certifications,
      createdAt: now,
      updatedAt: now,
    };
  },

  updateResume(id: number, userId: string, data: Partial<Omit<ResumeData, 'id' | 'userId' | 'createdAt'>>): ResumeData | null {
    initAlaSql();
    const existing = alasqlDb.getResumeById(id, userId);
    if (!existing) return null;
    const now = new Date().toISOString();

    sqlQuery(`
      UPDATE resumes SET
        title = ?,
        target_job = ?,
        job_description = ?,
        template_id = ?,
        personal_info = ?,
        summary = ?,
        skills = ?,
        work_experience = ?,
        education = ?,
        projects = ?,
        certifications = ?,
        updated_at = ?
      WHERE id = ? AND user_id = ?
    `, [
      data.title !== undefined ? data.title : existing.title,
      data.targetJob !== undefined ? data.targetJob : existing.targetJob,
      data.jobDescription !== undefined ? data.jobDescription : existing.jobDescription,
      data.templateId !== undefined ? data.templateId : existing.templateId,
      data.personalInfo !== undefined ? JSON.stringify(data.personalInfo) : JSON.stringify(existing.personalInfo),
      data.summary !== undefined ? data.summary : existing.summary,
      data.skills !== undefined ? JSON.stringify(data.skills) : JSON.stringify(existing.skills),
      data.workExperience !== undefined ? JSON.stringify(data.workExperience) : JSON.stringify(existing.workExperience),
      data.education !== undefined ? JSON.stringify(data.education) : JSON.stringify(existing.education),
      data.projects !== undefined ? JSON.stringify(data.projects) : JSON.stringify(existing.projects || []),
      data.certifications !== undefined ? JSON.stringify(data.certifications) : JSON.stringify(existing.certifications || []),
      now,
      id,
      userId
    ]);

    saveAlaSqlToDisk();
    return alasqlDb.getResumeById(id, userId);
  },

  deleteResume(id: number, userId: string): boolean {
    initAlaSql();
    sqlQuery('DELETE FROM resume_versions WHERE resume_id = ? AND user_id = ?', [id, userId]);
    sqlQuery('DELETE FROM resumes WHERE id = ? AND user_id = ?', [id, userId]);
    saveAlaSqlToDisk();
    return true;
  },

  getAllResumesForAdmin(): any[] {
    initAlaSql();
    return sqlQuery<any[]>('SELECT * FROM resumes ORDER BY id DESC') || [];
  },

  // Resume Versions
  getResumeVersions(resumeId: number, userId: string): ResumeVersionItem[] {
    initAlaSql();
    const rows = sqlQuery<any[]>('SELECT * FROM resume_versions WHERE resume_id = ? AND user_id = ? ORDER BY version_number DESC', [resumeId, userId]) || [];
    return rows.map((r: any) => ({
      id: r.id,
      resumeId: r.resume_id,
      userId: r.user_id,
      versionNumber: r.version_number,
      versionName: r.version_name,
      snapshot: JSON.parse(r.snapshot),
      changelog: r.changelog || undefined,
      createdAt: r.created_at,
    }));
  },

  createResumeVersion(resumeId: number, userId: string, versionName: string, snapshot: ResumeData, changelog?: string): ResumeVersionItem {
    initAlaSql();
    const existing = alasqlDb.getResumeVersions(resumeId, userId);
    const nextNumber = existing.length > 0 ? Math.max(...existing.map((e) => e.versionNumber)) + 1 : 1;
    const allVersions = sqlQuery<any[]>('SELECT * FROM resume_versions') || [];
    const newId = allVersions.length > 0 ? Math.max(...allVersions.map((v: any) => v.id || 0)) + 1 : 1;
    const now = new Date().toISOString();

    const record = {
      id: newId,
      resume_id: resumeId,
      user_id: userId,
      version_number: nextNumber,
      version_name: versionName || `Version ${nextNumber}`,
      snapshot: JSON.stringify(snapshot),
      changelog: changelog || null,
      created_at: now,
    };

    sqlQuery('INSERT INTO resume_versions VALUES ?', [record]);
    saveAlaSqlToDisk();

    return {
      id: newId,
      resumeId,
      userId,
      versionNumber: nextNumber,
      versionName: record.version_name,
      snapshot,
      changelog,
      createdAt: now,
    };
  },

  restoreResumeVersion(versionId: number, userId: string): ResumeData | null {
    initAlaSql();
    const rows = sqlQuery<any[]>('SELECT * FROM resume_versions WHERE id = ? AND user_id = ?', [versionId, userId]);
    if (!rows || rows.length === 0) return null;
    const v = rows[0];
    const snapshot: ResumeData = JSON.parse(v.snapshot);

    const updated = alasqlDb.updateResume(v.resume_id, userId, {
      title: snapshot.title,
      targetJob: snapshot.targetJob,
      jobDescription: snapshot.jobDescription,
      templateId: snapshot.templateId,
      personalInfo: snapshot.personalInfo,
      summary: snapshot.summary,
      skills: snapshot.skills,
      workExperience: snapshot.workExperience,
      education: snapshot.education,
      projects: snapshot.projects,
      certifications: snapshot.certifications,
    });

    return updated;
  },

  deleteResumeVersion(versionId: number, userId: string): boolean {
    initAlaSql();
    sqlQuery('DELETE FROM resume_versions WHERE id = ? AND user_id = ?', [versionId, userId]);
    saveAlaSqlToDisk();
    return true;
  },

  // Raw query for Admin panel / SQL Explorer
  executeQuery(sqlText: string) {
    initAlaSql();
    return sqlQuery(sqlText);
  }
};
