import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { resumeVersions, resumes } from './schema.ts';
import { ResumeData, ResumeVersionItem } from '../types/resume.ts';

export async function getResumeVersions(resumeId: number, userId: string): Promise<ResumeVersionItem[]> {
  try {
    const rows = await db.select().from(resumeVersions)
      .where(and(eq(resumeVersions.resumeId, resumeId), eq(resumeVersions.userId, userId)))
      .orderBy(desc(resumeVersions.versionNumber));

    return rows.map((r) => ({
      id: r.id,
      resumeId: r.resumeId,
      userId: r.userId,
      versionNumber: r.versionNumber,
      versionName: r.versionName,
      snapshot: JSON.parse(r.snapshot),
      changelog: r.changelog || undefined,
      createdAt: r.createdAt ? r.createdAt.toISOString() : new Date().toISOString(),
    }));
  } catch (error) {
    console.error('Database query failed in getResumeVersions:', error);
    throw new Error('Failed to retrieve resume version history.', { cause: error });
  }
}

export async function createResumeVersion(
  resumeId: number,
  userId: string,
  versionName: string,
  snapshot: ResumeData,
  changelog?: string
): Promise<ResumeVersionItem> {
  try {
    // Get current max version number
    const existing = await db.select().from(resumeVersions)
      .where(and(eq(resumeVersions.resumeId, resumeId), eq(resumeVersions.userId, userId)))
      .orderBy(desc(resumeVersions.versionNumber))
      .limit(1);

    const nextNumber = existing.length > 0 ? existing[0].versionNumber + 1 : 1;

    const inserted = await db.insert(resumeVersions)
      .values({
        resumeId,
        userId,
        versionNumber: nextNumber,
        versionName: versionName || `Version ${nextNumber}`,
        snapshot: JSON.stringify(snapshot),
        changelog: changelog || null,
        createdAt: new Date(),
      })
      .returning();

    const r = inserted[0];
    return {
      id: r.id,
      resumeId: r.resumeId,
      userId: r.userId,
      versionNumber: r.versionNumber,
      versionName: r.versionName,
      snapshot: JSON.parse(r.snapshot),
      changelog: r.changelog || undefined,
      createdAt: r.createdAt ? r.createdAt.toISOString() : new Date().toISOString(),
    };
  } catch (error) {
    console.error('Database query failed in createResumeVersion:', error);
    throw new Error('Failed to save resume version.', { cause: error });
  }
}

export async function restoreResumeVersion(
  resumeId: number,
  versionId: number,
  userId: string
): Promise<ResumeData> {
  try {
    const versionRow = await db.select().from(resumeVersions)
      .where(and(eq(resumeVersions.id, versionId), eq(resumeVersions.resumeId, resumeId), eq(resumeVersions.userId, userId)))
      .limit(1);

    if (versionRow.length === 0) {
      throw new Error('Version snapshot not found.');
    }

    const snapshotData: ResumeData = JSON.parse(versionRow[0].snapshot);

    // Update active resume
    await db.update(resumes)
      .set({
        title: snapshotData.title,
        targetJob: snapshotData.targetJob,
        jobDescription: snapshotData.jobDescription || '',
        templateId: snapshotData.templateId || 'modern',
        personalInfo: JSON.stringify(snapshotData.personalInfo),
        summary: snapshotData.summary,
        skills: JSON.stringify(snapshotData.skills),
        workExperience: JSON.stringify(snapshotData.workExperience),
        education: JSON.stringify(snapshotData.education),
        projects: JSON.stringify(snapshotData.projects || []),
        certifications: JSON.stringify(snapshotData.certifications || []),
        updatedAt: new Date(),
      })
      .where(and(eq(resumes.id, resumeId), eq(resumes.userId, userId)));

    return {
      ...snapshotData,
      id: resumeId,
      userId,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Database query failed in restoreResumeVersion:', error);
    throw new Error('Failed to restore resume version.', { cause: error });
  }
}

export async function deleteResumeVersion(
  versionId: number,
  resumeId: number,
  userId: string
): Promise<boolean> {
  try {
    const result = await db.delete(resumeVersions)
      .where(and(eq(resumeVersions.id, versionId), eq(resumeVersions.resumeId, resumeId), eq(resumeVersions.userId, userId)))
      .returning({ id: resumeVersions.id });

    return result.length > 0;
  } catch (error) {
    console.error('Database query failed in deleteResumeVersion:', error);
    throw new Error('Failed to delete resume version.', { cause: error });
  }
}
