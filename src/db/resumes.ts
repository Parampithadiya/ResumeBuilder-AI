import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { resumes } from './schema.ts';
import { ResumeData } from '../types/resume.ts';

export async function getUserResumes(userId: string): Promise<ResumeData[]> {
  try {
    const rows = await db.select().from(resumes)
      .where(eq(resumes.userId, userId))
      .orderBy(desc(resumes.updatedAt));

    return rows.map((r) => ({
      id: r.id,
      userId: r.userId,
      title: r.title,
      targetJob: r.targetJob,
      jobDescription: r.jobDescription || '',
      templateId: (r.templateId as ResumeData['templateId']) || 'modern',
      personalInfo: JSON.parse(r.personalInfo),
      summary: r.summary,
      skills: JSON.parse(r.skills),
      workExperience: JSON.parse(r.workExperience),
      education: JSON.parse(r.education),
      projects: r.projects ? JSON.parse(r.projects) : [],
      certifications: r.certifications ? JSON.parse(r.certifications) : [],
      createdAt: r.createdAt ? r.createdAt.toISOString() : undefined,
      updatedAt: r.updatedAt ? r.updatedAt.toISOString() : undefined,
    }));
  } catch (error) {
    console.error('Database query failed in getUserResumes:', error);
    throw new Error('Failed to retrieve user resumes.', { cause: error });
  }
}

export async function getResumeById(id: number, userId: string): Promise<ResumeData | null> {
  try {
    const rows = await db.select().from(resumes)
      .where(and(eq(resumes.id, id), eq(resumes.userId, userId)))
      .limit(1);

    if (rows.length === 0) return null;
    const r = rows[0];

    return {
      id: r.id,
      userId: r.userId,
      title: r.title,
      targetJob: r.targetJob,
      jobDescription: r.jobDescription || '',
      templateId: (r.templateId as ResumeData['templateId']) || 'modern',
      personalInfo: JSON.parse(r.personalInfo),
      summary: r.summary,
      skills: JSON.parse(r.skills),
      workExperience: JSON.parse(r.workExperience),
      education: JSON.parse(r.education),
      projects: r.projects ? JSON.parse(r.projects) : [],
      certifications: r.certifications ? JSON.parse(r.certifications) : [],
      createdAt: r.createdAt ? r.createdAt.toISOString() : undefined,
      updatedAt: r.updatedAt ? r.updatedAt.toISOString() : undefined,
    };
  } catch (error) {
    console.error('Database query failed in getResumeById:', error);
    throw new Error('Failed to retrieve resume.', { cause: error });
  }
}

export async function createResume(userId: string, data: Omit<ResumeData, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<ResumeData> {
  try {
    const inserted = await db.insert(resumes)
      .values({
        userId,
        title: data.title || `${data.targetJob} Resume`,
        targetJob: data.targetJob,
        jobDescription: data.jobDescription || '',
        templateId: data.templateId || 'modern',
        personalInfo: JSON.stringify(data.personalInfo),
        summary: data.summary,
        skills: JSON.stringify(data.skills),
        workExperience: JSON.stringify(data.workExperience),
        education: JSON.stringify(data.education),
        projects: JSON.stringify(data.projects || []),
        certifications: JSON.stringify(data.certifications || []),
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    const r = inserted[0];
    return {
      id: r.id,
      userId: r.userId,
      title: r.title,
      targetJob: r.targetJob,
      jobDescription: r.jobDescription || '',
      templateId: (r.templateId as ResumeData['templateId']) || 'modern',
      personalInfo: JSON.parse(r.personalInfo),
      summary: r.summary,
      skills: JSON.parse(r.skills),
      workExperience: JSON.parse(r.workExperience),
      education: JSON.parse(r.education),
      projects: r.projects ? JSON.parse(r.projects) : [],
      certifications: r.certifications ? JSON.parse(r.certifications) : [],
      createdAt: r.createdAt ? r.createdAt.toISOString() : undefined,
      updatedAt: r.updatedAt ? r.updatedAt.toISOString() : undefined,
    };
  } catch (error) {
    console.error('Database query failed in createResume:', error);
    throw new Error('Failed to create resume.', { cause: error });
  }
}

export async function updateResume(id: number, userId: string, data: Partial<ResumeData>): Promise<ResumeData> {
  try {
    const payload: Record<string, any> = {
      updatedAt: new Date(),
    };

    if (data.title !== undefined) payload.title = data.title;
    if (data.targetJob !== undefined) payload.targetJob = data.targetJob;
    if (data.jobDescription !== undefined) payload.jobDescription = data.jobDescription;
    if (data.templateId !== undefined) payload.templateId = data.templateId;
    if (data.personalInfo !== undefined) payload.personalInfo = JSON.stringify(data.personalInfo);
    if (data.summary !== undefined) payload.summary = data.summary;
    if (data.skills !== undefined) payload.skills = JSON.stringify(data.skills);
    if (data.workExperience !== undefined) payload.workExperience = JSON.stringify(data.workExperience);
    if (data.education !== undefined) payload.education = JSON.stringify(data.education);
    if (data.projects !== undefined) payload.projects = JSON.stringify(data.projects);
    if (data.certifications !== undefined) payload.certifications = JSON.stringify(data.certifications);

    await db.update(resumes)
      .set(payload)
      .where(and(eq(resumes.id, id), eq(resumes.userId, userId)));

    const updated = await getResumeById(id, userId);
    if (!updated) {
      throw new Error('Resume not found after update.');
    }
    return updated;
  } catch (error) {
    console.error('Database query failed in updateResume:', error);
    throw new Error('Failed to update resume.', { cause: error });
  }
}

export async function deleteResume(id: number, userId: string): Promise<boolean> {
  try {
    const result = await db.delete(resumes)
      .where(and(eq(resumes.id, id), eq(resumes.userId, userId)))
      .returning({ id: resumes.id });

    return result.length > 0;
  } catch (error) {
    console.error('Database query failed in deleteResume:', error);
    throw new Error('Failed to delete resume.', { cause: error });
  }
}
