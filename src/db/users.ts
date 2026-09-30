import { desc, eq, or } from 'drizzle-orm';
import crypto from 'crypto';
import { db } from './index.ts';
import { users, userProfiles, resumes } from './schema.ts';
import { UserProfileData } from '../types/resume.ts';
import { alasqlDb, shouldUseAlaSql } from './alasql.ts';

const ADMIN_EMAILS = ['admin@resumecraft.ai'];

export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password + '_salt_resumecraft_2026').digest('hex');
}

export async function getOrCreateUser(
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
  if (shouldUseAlaSql()) {
    return alasqlDb.getOrCreateUser(uid, email, displayName, photoURL, forcedRole, extraProfile);
  }

  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    const isAdminEmail = ADMIN_EMAILS.includes(email.toLowerCase());
    const roleToAssign = forcedRole || (isAdminEmail ? 'admin' : 'user');

    if (existing.length > 0) {
      const current = existing[0];
      const newRole = forcedRole || (isAdminEmail ? 'admin' : current.role);
      await db.update(users)
        .set({
          displayName: displayName || current.displayName,
          photoURL: photoURL || current.photoURL,
          username: extraProfile?.username || current.username,
          firstName: extraProfile?.firstName || current.firstName,
          lastName: extraProfile?.lastName || current.lastName,
          contact: extraProfile?.contact || current.contact,
          birthdate: extraProfile?.birthdate || current.birthdate,
          role: newRole,
          updatedAt: new Date(),
        })
        .where(eq(users.uid, uid));

      return {
        ...current,
        role: newRole,
        username: extraProfile?.username || current.username,
        firstName: extraProfile?.firstName || current.firstName,
        lastName: extraProfile?.lastName || current.lastName,
        contact: extraProfile?.contact || current.contact,
        birthdate: extraProfile?.birthdate || current.birthdate,
      };
    }

    const inserted = await db.insert(users)
      .values({
        uid,
        email,
        displayName: displayName || null,
        photoURL: photoURL || null,
        username: extraProfile?.username || null,
        firstName: extraProfile?.firstName || null,
        lastName: extraProfile?.lastName || null,
        contact: extraProfile?.contact || null,
        birthdate: extraProfile?.birthdate || null,
        role: roleToAssign,
      })
      .returning();

    if (extraProfile?.firstName || extraProfile?.lastName || extraProfile?.contact) {
      try {
        const fullName = [extraProfile.firstName, extraProfile.lastName].filter(Boolean).join(' ') || displayName || '';
        await upsertUserProfile(uid, {
          fullName,
          email,
          phone: extraProfile.contact || '',
        });
      } catch (profErr) {
        console.warn('Could not auto-populate user profile:', profErr);
      }
    }

    return inserted[0];
  } catch (error) {
    console.warn('PostgreSQL failed in getOrCreateUser, falling back to AlaSQL:', error);
    return alasqlDb.getOrCreateUser(uid, email, displayName, photoURL, forcedRole, extraProfile);
  }
}

export async function isUsernameTaken(username: string, excludeUid?: string): Promise<boolean> {
  const trimmed = username.trim().toLowerCase();
  const reserved = ['admin', 'administrator', 'root', 'user', 'guest', 'candidate', 'support', 'help', 'api', 'resumecraft'];
  if (reserved.includes(trimmed)) return true;

  if (shouldUseAlaSql()) {
    return alasqlDb.isUsernameTaken(username, excludeUid);
  }

  try {
    const allUsers = await db.select({ uid: users.uid, username: users.username }).from(users);
    return allUsers.some(
      (u) => u.username && u.username.toLowerCase() === trimmed && u.uid !== excludeUid
    );
  } catch (err) {
    console.warn('PostgreSQL check username failed, falling back to AlaSQL:', err);
    return alasqlDb.isUsernameTaken(username, excludeUid);
  }
}

export async function registerAppUser(data: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  username: string;
  contact: string;
  birthdate: string;
}) {
  if (shouldUseAlaSql()) {
    return alasqlDb.registerUser(data);
  }

  try {
    const normalizedEmail = data.email.trim().toLowerCase();
    const normalizedUser = data.username.trim().toLowerCase();

    // Check existing email
    const existingEmail = await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1);
    if (existingEmail.length > 0) {
      throw new Error('An account with this email address already exists. Please sign in instead.');
    }

    // Check username taken
    const taken = await isUsernameTaken(normalizedUser);
    if (taken) {
      throw new Error(`Username @${normalizedUser} is already taken. Please choose another.`);
    }

    const uid = 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 8);
    const displayName = `${data.firstName.trim()} ${data.lastName.trim()}`;
    const isAdminEmail = ADMIN_EMAILS.includes(normalizedEmail);
    const role = isAdminEmail ? 'admin' : 'user';
    const hashed = hashPassword(data.password);

    const inserted = await db.insert(users)
      .values({
        uid,
        email: normalizedEmail,
        username: normalizedUser,
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        contact: data.contact.trim(),
        birthdate: data.birthdate,
        passwordHash: hashed,
        displayName,
        role,
      })
      .returning();

    // Pre-seed profile
    try {
      await upsertUserProfile(uid, {
        fullName: displayName,
        email: normalizedEmail,
        phone: data.contact.trim(),
      });
    } catch (profErr) {
      console.warn('Could not auto-populate user profile:', profErr);
    }

    return inserted[0];
  } catch (error: any) {
    if (error.message?.includes('already exists') || error.message?.includes('already taken')) {
      throw error;
    }
    console.warn('PostgreSQL register failed, using AlaSQL embedded database:', error);
    return alasqlDb.registerUser(data);
  }
}

export async function verifyAppUserLogin(emailOrUser: string, pass: string) {
  if (shouldUseAlaSql()) {
    return alasqlDb.verifyLogin(emailOrUser, pass);
  }

  try {
    const query = emailOrUser.trim().toLowerCase();
    const found = await db.select().from(users).where(
      or(eq(users.email, query), eq(users.username, query))
    ).limit(1);

    if (found.length === 0) {
      return alasqlDb.verifyLogin(emailOrUser, pass);
    }

    const user = found[0];
    if (!user.passwordHash) {
      return null;
    }

    const hashed = hashPassword(pass);
    if (hashed !== user.passwordHash) {
      return null;
    }

    return user;
  } catch (err) {
    console.warn('PostgreSQL verifyLogin failed, using AlaSQL:', err);
    return alasqlDb.verifyLogin(emailOrUser, pass);
  }
}

export async function getUserRole(userId: string): Promise<string> {
  if (shouldUseAlaSql()) {
    return alasqlDb.getUserRole(userId);
  }

  try {
    const res = await db.select({ role: users.role }).from(users).where(eq(users.uid, userId)).limit(1);
    return res.length > 0 ? res[0].role : 'user';
  } catch (err) {
    return alasqlDb.getUserRole(userId);
  }
}

export async function getAllUsersForAdmin() {
  if (shouldUseAlaSql()) {
    const usersList = alasqlDb.getAllUsersForAdmin();
    const resumesList = alasqlDb.getAllResumesForAdmin();
    return usersList.map((u: any) => ({
      id: u.id,
      uid: u.uid,
      email: u.email,
      displayName: u.display_name,
      role: u.role,
      createdAt: u.created_at,
      resumeCount: resumesList.filter((r: any) => r.user_id === u.uid).length,
    }));
  }

  try {
    const allUsers = await db.select().from(users).orderBy(desc(users.createdAt));
    const allResumes = await db.select({ id: resumes.id, userId: resumes.userId, title: resumes.title, targetJob: resumes.targetJob, updatedAt: resumes.updatedAt }).from(resumes);

    return allUsers.map((u) => ({
      id: u.id,
      uid: u.uid,
      email: u.email,
      displayName: u.displayName,
      role: u.role,
      createdAt: u.createdAt ? u.createdAt.toISOString() : undefined,
      resumeCount: allResumes.filter((r) => r.userId === u.uid).length,
    }));
  } catch (error) {
    console.warn('PostgreSQL getAllUsersForAdmin failed, using AlaSQL:', error);
    const usersList = alasqlDb.getAllUsersForAdmin();
    const resumesList = alasqlDb.getAllResumesForAdmin();
    return usersList.map((u: any) => ({
      id: u.id,
      uid: u.uid,
      email: u.email,
      displayName: u.display_name,
      role: u.role,
      createdAt: u.created_at,
      resumeCount: resumesList.filter((r: any) => r.user_id === u.uid).length,
    }));
  }
}

export async function getAllResumesForAdmin() {
  if (shouldUseAlaSql()) {
    const all = alasqlDb.getAllResumesForAdmin();
    return all.map((r: any) => ({
      id: r.id,
      userId: r.user_id,
      title: r.title,
      targetJob: r.target_job,
      templateId: r.template_id,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  }

  try {
    const all = await db.select().from(resumes).orderBy(desc(resumes.updatedAt));
    return all.map((r) => ({
      id: r.id,
      userId: r.userId,
      title: r.title,
      targetJob: r.targetJob,
      templateId: r.templateId,
      createdAt: r.createdAt ? r.createdAt.toISOString() : undefined,
      updatedAt: r.updatedAt ? r.updatedAt.toISOString() : undefined,
    }));
  } catch (error) {
    console.warn('PostgreSQL getAllResumesForAdmin failed, using AlaSQL:', error);
    const all = alasqlDb.getAllResumesForAdmin();
    return all.map((r: any) => ({
      id: r.id,
      userId: r.user_id,
      title: r.title,
      targetJob: r.target_job,
      templateId: r.template_id,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  }
}

export async function getUserProfile(userId: string): Promise<UserProfileData | null> {
  if (shouldUseAlaSql()) {
    return alasqlDb.getUserProfile(userId);
  }

  try {
    const res = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1);
    if (res.length === 0) return null;
    const row = res[0];
    return {
      id: row.id,
      userId: row.userId,
      fullName: row.fullName || '',
      email: row.email || '',
      phone: row.phone || '',
      location: row.location || '',
      linkedIn: row.linkedIn || '',
      github: row.github || '',
      portfolio: row.portfolio || '',
      headline: row.headline || '',
      bioSummary: row.bioSummary || '',
      educationHistory: row.educationHistory ? JSON.parse(row.educationHistory) : [],
      workHistory: row.workHistory ? JSON.parse(row.workHistory) : [],
      skillsList: row.skillsList ? JSON.parse(row.skillsList) : [],
      updatedAt: row.updatedAt ? row.updatedAt.toISOString() : undefined,
    };
  } catch (error) {
    console.warn('PostgreSQL getUserProfile failed, using AlaSQL:', error);
    return alasqlDb.getUserProfile(userId);
  }
}

export async function upsertUserProfile(userId: string, data: Partial<UserProfileData>): Promise<UserProfileData> {
  if (shouldUseAlaSql()) {
    const prof = alasqlDb.upsertUserProfile(userId, data);
    return prof!;
  }

  try {
    const existing = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1);
    
    const payload = {
      fullName: data.fullName ?? '',
      email: data.email ?? '',
      phone: data.phone ?? '',
      location: data.location ?? '',
      linkedIn: data.linkedIn ?? '',
      github: data.github ?? '',
      portfolio: data.portfolio ?? '',
      headline: data.headline ?? '',
      bioSummary: data.bioSummary ?? '',
      educationHistory: JSON.stringify(data.educationHistory ?? []),
      workHistory: JSON.stringify(data.workHistory ?? []),
      skillsList: JSON.stringify(data.skillsList ?? []),
      updatedAt: new Date(),
    };

    if (existing.length > 0) {
      await db.update(userProfiles)
        .set(payload)
        .where(eq(userProfiles.userId, userId));
    } else {
      await db.insert(userProfiles)
        .values({
          userId,
          ...payload,
        });
    }

    const updated = await getUserProfile(userId);
    return updated!;
  } catch (error) {
    console.warn('PostgreSQL upsertUserProfile failed, using AlaSQL:', error);
    const prof = alasqlDb.upsertUserProfile(userId, data);
    return prof!;
  }
}
