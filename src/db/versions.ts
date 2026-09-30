import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { resumeVersions, resumes } from './schema.ts';
import { ResumeData, ResumeVersionItem } from '../types/resume.ts';
import { alasqlDb, shouldUseAlaSql } from './alasql.ts';

export async function getResumeVersions(resumeId: number, userId: string): Promise<ResumeVersionItem[]> {
  if (shouldUseAlaSql()) {
    return alasqlDb.getResumeVersions(resumeId, userId);
  }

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
    console.warn('PostgreSQL getResumeVersions failed, falling back to AlaSQL:', error);
    return alasqlDb.getResumeVersions(resumeId, userId);
  }
}

export async function createResumeVersion(
  resumeId: number,
  userId: string,
  versionName: string,
  snapshot: ResumeData,
  changelog?: string
): Promise<ResumeVersionItem> {
  if (shouldUseAlaSql()) {
    return alasqlDb.createResumeVersion(resumeId, userId, versionName, snapshot, changelog);
  }

  try {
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
    console.warn('PostgreSQL createResumeVersion failed, falling back to AlaSQL:', error);
    return alasqlDb.createResumeVersion(resumeId, userId, versionName, snapshot, changelog);
  }
}

export async function restoreResumeVersion(
  resumeId: number,
  versionId: number,
  userId: string
): Promise<ResumeData> {
  if (shouldUseAlaSql()) {
    const res = alasqlDb.restoreResumeVersion(versionId, userId);
    if (!res) throw new Error('Version snapshot not found.');
    return res;
  }

  try {
    const versionRow = await db.select().from(resumeVersions)
      .where(and(eq(resumeVersions.id, versionId), eq(resumeVersions.resumeId, resumeId), eq(resumeVersions.userId, userId)))
      .limit(1);

    if (versionRow.length === 0) {
      throw new Error('Version snapshot not found.');
    }

    const snapshotData: ResumeData = JSON.parse(versionRow[0].snapshot);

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
    console.warn('PostgreSQL restoreResumeVersion failed, falling back to AlaSQL:', error);
    const res = alasqlDb.restoreResumeVersion(versionId, userId);
    if (!res) throw new Error('Version snapshot not found.');
    return res;
  }
}

export async function deleteResumeVersion(
  versionId: number,
  resumeId: number,
  userId: string
): Promise<boolean> {
  if (shouldUseAlaSql()) {
    return alasqlDb.deleteResumeVersion(versionId, userId);
  }

  try {
    const result = await db.delete(resumeVersions)
      .where(and(eq(resumeVersions.id, versionId), eq(resumeVersions.resumeId, resumeId), eq(resumeVersions.userId, userId)))
      .returning({ id: resumeVersions.id });

    return result.length > 0;
  } catch (error) {
    console.warn('PostgreSQL deleteResumeVersion failed, falling back to AlaSQL:', error);
    return alasqlDb.deleteResumeVersion(versionId, userId);
  }
}
