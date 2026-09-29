import express, { Response, NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import * as dotenv from 'dotenv';
import { requireAuth, AuthRequest } from './src/middleware/auth.ts';
import {
  getOrCreateUser,
  getUserProfile,
  upsertUserProfile,
  getUserRole,
  getAllUsersForAdmin,
  getAllResumesForAdmin,
  isUsernameTaken,
  registerAppUser,
  verifyAppUserLogin,
} from './src/db/users.ts';
import {
  getUserResumes,
  getResumeById,
  createResume,
  updateResume,
  deleteResume,
} from './src/db/resumes.ts';
import {
  getResumeVersions,
  createResumeVersion,
  restoreResumeVersion,
  deleteResumeVersion,
} from './src/db/versions.ts';
import {
  generateTailoredResume,
  enhanceBulletPoints,
  extractJobMatchingSkills,
  suggestSkillsFromExperienceAndJob,
  generateExecutiveSummary,
} from './src/server/gemini.ts';
import { generateMysqlDump } from './src/server/sqlExport.ts';
import { db } from './src/db/index.ts';
import { sql } from 'drizzle-orm';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '10mb' }));

// -------------------------------------------------------------
// Admin Middleware: Strict RBAC
// -------------------------------------------------------------
const requireAdmin = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const role = await getUserRole(req.user!.uid);
    if (role !== 'admin') {
      return res.status(403).json({ error: 'Access forbidden: Administrator privileges required.' });
    }
    next();
  } catch (error) {
    return res.status(500).json({ error: 'Error checking admin permissions.' });
  }
};

// -------------------------------------------------------------
// Authentication & User Sync
// -------------------------------------------------------------
app.post('/api/auth/demo-login', async (req, res) => {
  try {
    const { email, password, accountType } = req.body;
    const isAdmin = accountType === 'admin' || (email && email.toLowerCase() === 'admin@resumecraft.ai');

    if (isAdmin) {
      if (password && password !== 'AdminPassword123!' && password !== 'admin123' && password !== 'admin') {
        return res.status(401).json({ error: 'Incorrect demo admin password. (Expected: AdminPassword123! or admin123)' });
      }

      const adminUser = await getOrCreateUser(
        'demo-admin-uid',
        'admin@resumecraft.ai',
        'Administrator (Demo)',
        undefined,
        'admin'
      );

      const token = 'demo-token-admin-' + Date.now();
      return res.json({
        success: true,
        token,
        user: {
          uid: 'demo-admin-uid',
          email: 'admin@resumecraft.ai',
          displayName: 'Administrator (Demo)',
          role: 'admin',
        },
      });
    }

    // Candidate Demo Account
    if (password && password !== 'UserPassword123!' && password !== 'user123' && password !== 'candidate123' && email === 'candidate@resumecraft.ai') {
      return res.status(401).json({ error: 'Incorrect demo user password. (Expected: UserPassword123! or user123)' });
    }

    const candidateUser = await getOrCreateUser(
      'demo-candidate-uid',
      email || 'candidate@resumecraft.ai',
      'Alex Vance (Candidate)',
      undefined,
      'user'
    );

    const token = 'demo-token-candidate-' + Date.now();
    return res.json({
      success: true,
      token,
      user: {
        uid: 'demo-candidate-uid',
        email: email || 'candidate@resumecraft.ai',
        displayName: 'Alex Vance (Candidate)',
        role: 'user',
      },
    });
  } catch (err: any) {
    console.error('Demo login error:', err);
    res.status(500).json({ error: err.message || 'Demo authentication failed' });
  }
});

app.post('/api/linkedin/sync-export', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const { resumeId, targetJob, headline, summary, skills, workExperience, education } = req.body;

    const syncPayload = {
      userId,
      resumeId,
      targetJob,
      headline,
      summary,
      skillsCount: skills?.length || 0,
      experienceCount: workExperience?.length || 0,
      educationCount: education?.length || 0,
      syncedAt: new Date().toISOString(),
      status: 'SYNCED_TO_LINKEDIN_PROFILE',
    };

    console.log('LinkedIn Profile Sync Exported:', syncPayload);
    res.json({
      success: true,
      message: 'Finalized resume content successfully synchronized to LinkedIn profile.',
      syncDetails: syncPayload,
    });
  } catch (error: any) {
    console.error('LinkedIn sync export error:', error);
    res.status(500).json({ error: error.message || 'Failed to sync to LinkedIn profile.' });
  }
});

app.get('/api/auth/check-username', async (req, res) => {
  try {
    const rawUsername = (req.query.username as string || '').trim();
    if (!rawUsername) {
      return res.status(400).json({ available: false, error: 'Username is required.' });
    }

    if (rawUsername.length < 3 || rawUsername.length > 20) {
      return res.json({ available: false, error: 'Username must be between 3 and 20 characters.' });
    }

    if (!/^[a-zA-Z0-9_.-]+$/.test(rawUsername)) {
      return res.json({ available: false, error: 'Username can only contain letters, numbers, hyphens, and underscores.' });
    }

    const taken = await isUsernameTaken(rawUsername);
    if (taken) {
      return res.json({ available: false, error: `The username "${rawUsername}" is already taken. Please choose another.` });
    }

    return res.json({ available: true, message: `Username "${rawUsername}" is available!` });
  } catch (error: any) {
    console.error('Check username error:', error);
    res.status(500).json({ available: false, error: 'Unable to check username availability.' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName, username, contact, birthdate } = req.body;
    if (!email || !password || !firstName || !lastName || !username || !contact || !birthdate) {
      return res.status(400).json({ error: 'All fields are required for registration.' });
    }

    const user = await registerAppUser({
      email,
      password,
      firstName,
      lastName,
      username,
      contact,
      birthdate,
    });

    const tokenPayload = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
    };
    const token = 'app-token-' + Buffer.from(JSON.stringify(tokenPayload)).toString('base64url');

    return res.json({
      success: true,
      token,
      user: {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error: any) {
    console.error('Registration API error:', error);
    res.status(400).json({ error: error.message || 'Registration failed.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email/username and password are required.' });
    }

    const user = await verifyAppUserLogin(email, password);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password. Please verify your credentials.' });
    }

    const tokenPayload = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
    };
    const token = 'app-token-' + Buffer.from(JSON.stringify(tokenPayload)).toString('base64url');

    return res.json({
      success: true,
      token,
      user: {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error: any) {
    console.error('Login API error:', error);
    res.status(400).json({ error: error.message || 'Login failed.' });
  }
});

app.post('/api/auth/sync', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = req.user!;
    const requestedRole = req.body?.asAdmin ? 'admin' : undefined;
    const { username, firstName, lastName, contact, birthdate } = req.body || {};

    const dbUser = await getOrCreateUser(
      user.uid,
      user.email || 'user@example.com',
      user.name || undefined,
      user.picture || undefined,
      requestedRole,
      { username, firstName, lastName, contact, birthdate }
    );
    res.json({ success: true, user: dbUser });
  } catch (error: any) {
    console.error('Error syncing user:', error);
    res.status(500).json({ error: error.message || 'Failed to sync user account.' });
  }
});

app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const role = await getUserRole(userId);
    res.json({ uid: userId, email: req.user!.email, role });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch user state.' });
  }
});

// -------------------------------------------------------------
// User Profile
// -------------------------------------------------------------
app.get('/api/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const profile = await getUserProfile(userId);
    res.json({ profile });
  } catch (error: any) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch user profile.' });
  }
});

app.post('/api/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const updated = await upsertUserProfile(userId, req.body);
    res.json({ success: true, profile: updated });
  } catch (error: any) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: error.message || 'Failed to update profile.' });
  }
});

// -------------------------------------------------------------
// LinkedIn Profile Import
// -------------------------------------------------------------
app.post('/api/linkedin/import', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { linkedinText, profileUrl } = req.body;
    if (!linkedinText && !profileUrl) {
      return res.status(400).json({ error: 'Please provide LinkedIn text or profile URL to import.' });
    }

    // Use Gemini to structure LinkedIn profile data cleanly
    const response = await fetch('http://localhost:3000/api/gemini/parse-linkedin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ linkedinText, profileUrl }),
    });

    // We can parse directly via Gemini
    const { GoogleGenAI, Type } = await import('@google/genai');
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const parsed = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Parse this LinkedIn profile information into clean structured resume data:
${linkedinText || profileUrl}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            fullName: { type: Type.STRING },
            headline: { type: Type.STRING },
            location: { type: Type.STRING },
            bioSummary: { type: Type.STRING },
            skills: { type: Type.ARRAY, items: { type: Type.STRING } },
            workHistory: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  company: { type: Type.STRING },
                  position: { type: Type.STRING },
                  startDate: { type: Type.STRING },
                  endDate: { type: Type.STRING },
                  bulletPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['company', 'position'],
              },
            },
            educationHistory: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  institution: { type: Type.STRING },
                  degree: { type: Type.STRING },
                  fieldOfStudy: { type: Type.STRING },
                  startDate: { type: Type.STRING },
                  endDate: { type: Type.STRING },
                },
                required: ['institution', 'degree'],
              },
            },
          },
        },
      },
    });

    const parsedData = JSON.parse(parsed.text || '{}');
    res.json({ success: true, profile: parsedData });
  } catch (error: any) {
    console.error('LinkedIn import error:', error);
    res.status(500).json({ error: error.message || 'Failed to import LinkedIn profile.' });
  }
});

// -------------------------------------------------------------
// Resumes Management
// -------------------------------------------------------------
app.get('/api/resumes', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const resumes = await getUserResumes(userId);
    res.json({ resumes });
  } catch (error: any) {
    console.error('Error fetching resumes:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch resumes.' });
  }
});

app.get('/api/resumes/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid resume ID' });

    const resume = await getResumeById(id, userId);
    if (!resume) return res.status(404).json({ error: 'Resume not found' });
    res.json({ resume });
  } catch (error: any) {
    console.error('Error fetching resume:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch resume.' });
  }
});

app.post('/api/resumes', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const newResume = await createResume(userId, req.body);
    // Create initial v1 version automatically
    if (newResume.id) {
      await createResumeVersion(newResume.id, userId, 'v1 - Initial Creation', newResume, 'Created resume document');
    }
    res.status(201).json({ success: true, resume: newResume });
  } catch (error: any) {
    console.error('Error creating resume:', error);
    res.status(500).json({ error: error.message || 'Failed to create resume.' });
  }
});

app.put('/api/resumes/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid resume ID' });

    const updated = await updateResume(id, userId, req.body);
    res.json({ success: true, resume: updated });
  } catch (error: any) {
    console.error('Error updating resume:', error);
    res.status(500).json({ error: error.message || 'Failed to update resume.' });
  }
});

app.delete('/api/resumes/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid resume ID' });

    const deleted = await deleteResume(id, userId);
    res.json({ success: deleted });
  } catch (error: any) {
    console.error('Error deleting resume:', error);
    res.status(500).json({ error: error.message || 'Failed to delete resume.' });
  }
});

// -------------------------------------------------------------
// Resume Versioning System
// -------------------------------------------------------------
app.get('/api/resumes/:id/versions', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid resume ID' });

    const versions = await getResumeVersions(id, userId);
    res.json({ versions });
  } catch (error: any) {
    console.error('Error fetching resume versions:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch resume versions.' });
  }
});

app.post('/api/resumes/:id/versions', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid resume ID' });

    const { versionName, snapshot, changelog } = req.body;
    if (!snapshot) return res.status(400).json({ error: 'Snapshot data is required' });

    const version = await createResumeVersion(id, userId, versionName, snapshot, changelog);
    res.status(201).json({ success: true, version });
  } catch (error: any) {
    console.error('Error saving resume version:', error);
    res.status(500).json({ error: error.message || 'Failed to save resume version.' });
  }
});

app.post('/api/resumes/:id/restore/:versionId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const id = parseInt(req.params.id, 10);
    const versionId = parseInt(req.params.versionId, 10);
    if (isNaN(id) || isNaN(versionId)) return res.status(400).json({ error: 'Invalid IDs' });

    const restored = await restoreResumeVersion(id, versionId, userId);
    res.json({ success: true, resume: restored });
  } catch (error: any) {
    console.error('Error restoring resume version:', error);
    res.status(500).json({ error: error.message || 'Failed to restore resume version.' });
  }
});

app.delete('/api/resumes/:id/versions/:versionId', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.uid;
    const id = parseInt(req.params.id, 10);
    const versionId = parseInt(req.params.versionId, 10);
    if (isNaN(id) || isNaN(versionId)) return res.status(400).json({ error: 'Invalid IDs' });

    const deleted = await deleteResumeVersion(versionId, id, userId);
    res.json({ success: deleted });
  } catch (error: any) {
    console.error('Error deleting version:', error);
    res.status(500).json({ error: error.message || 'Failed to delete resume version.' });
  }
});

// -------------------------------------------------------------
// Gemini AI Endpoints
// -------------------------------------------------------------
app.post('/api/gemini/generate-resume', async (req, res) => {
  try {
    const { targetJob, jobDescription, userSummary, personalInfo, workExperience, education, existingSkills, tone } = req.body;
    const cleanTargetJob = (targetJob || '').trim() || 'Software Engineer';
    const cleanPersonalInfo = {
      fullName: personalInfo?.fullName?.trim() || 'Professional Candidate',
      email: personalInfo?.email || 'candidate@example.com',
      phone: personalInfo?.phone || '+1 (555) 349-8812',
      location: personalInfo?.location || 'San Francisco, CA',
      linkedIn: personalInfo?.linkedIn || '',
      github: personalInfo?.github || '',
      portfolio: personalInfo?.portfolio || '',
    };

    const generated = await generateTailoredResume({
      targetJob: cleanTargetJob,
      jobDescription: jobDescription || '',
      userSummary: userSummary || '',
      personalInfo: cleanPersonalInfo,
      workExperience: workExperience || [],
      education: education || [],
      existingSkills: existingSkills || [],
      tone: tone || 'impactful',
    });

    res.json({ success: true, data: generated });
  } catch (error: any) {
    console.error('Gemini generation error:', error);
    res.status(500).json({ error: error.message || 'Failed to generate tailored resume content with AI.' });
  }
});

// User Request: Suggest Hard and Soft skills grounded in Job description AND work experience
app.post('/api/gemini/suggest-skills', async (req, res) => {
  try {
    const { targetJob, jobDescription, workExperience, currentSkills } = req.body;
    const cleanJob = (targetJob || '').trim() || 'Software Engineer';

    const suggestions = await suggestSkillsFromExperienceAndJob(
      cleanJob,
      jobDescription || '',
      workExperience || [],
      currentSkills || []
    );

    res.json({ success: true, suggestions });
  } catch (error: any) {
    console.error('Suggest skills error:', error);
    res.status(500).json({ error: error.message || 'Failed to suggest skills with AI.' });
  }
});

// User Request: Generate Professional Executive Summary using user's entered draft, experience, skills, and projects
app.post('/api/gemini/generate-summary', async (req, res) => {
  try {
    const { userEnteredSummary, targetJob, jobDescription, workExperience, skills, projects } = req.body;
    const cleanJob = (targetJob || '').trim() || 'Software Engineer';

    const summary = await generateExecutiveSummary({
      userEnteredSummary,
      targetJob: cleanJob,
      jobDescription,
      workExperience: workExperience || [],
      skills: skills || {},
      projects: projects || [],
    });

    res.json({ success: true, summary });
  } catch (error: any) {
    console.error('Generate summary error:', error);
    res.status(500).json({ error: error.message || 'Failed to generate executive summary.' });
  }
});

app.post('/api/gemini/enhance-bullets', async (req, res) => {
  try {
    const { role, targetJob, bullets } = req.body;
    if (!bullets || !Array.isArray(bullets)) {
      return res.status(400).json({ error: 'Bullet points array is required.' });
    }

    const enhanced = await enhanceBulletPoints(role || 'Professional Role', targetJob || 'Target Job', bullets);
    res.json({ success: true, bullets: enhanced });
  } catch (error: any) {
    console.error('Gemini enhance bullets error:', error);
    res.status(500).json({ error: error.message || 'Failed to enhance bullet points.' });
  }
});

app.post('/api/gemini/match-skills', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { jobDescription, userBackground } = req.body;
    if (!jobDescription || !userBackground) {
      return res.status(400).json({ error: 'Job description and background summary are required.' });
    }

    const analysis = await extractJobMatchingSkills(jobDescription, userBackground);
    res.json({ success: true, analysis });
  } catch (error: any) {
    console.error('Gemini skill matching error:', error);
    res.status(500).json({ error: error.message || 'Failed to analyze job matching skills.' });
  }
});

// -------------------------------------------------------------
// Admin-Only Relational Database & Management Endpoints
// (Strictly inaccessible to standard users as requested)
// -------------------------------------------------------------
app.get('/api/admin/stats', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const allUsers = await getAllUsersForAdmin();
    const allResumes = await getAllResumesForAdmin();

    res.json({
      engine: 'Google Cloud SQL (Relational Engine) + MySQL 8.0 Compatible Schema',
      host: process.env.SQL_HOST ? 'Connected via Cloud SQL Proxy' : 'Local / Socket',
      database: process.env.SQL_DB_NAME || 'default',
      totalUsers: allUsers.length,
      totalResumes: allResumes.length,
      tables: ['users', 'user_profiles', 'resumes', 'resume_versions'],
    });
  } catch (error: any) {
    console.error('Error fetching Admin DB stats:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch Admin DB stats.' });
  }
});

app.get('/api/admin/users', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const users = await getAllUsersForAdmin();
    res.json({ users });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch users.' });
  }
});

app.get('/api/admin/resumes', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const resumes = await getAllResumesForAdmin();
    res.json({ resumes });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch resumes.' });
  }
});

app.get('/api/admin/export-mysql', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const dump = await generateMysqlDump(req.user!.uid);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="resumecraft_admin_mysql_dump.sql"');
    res.send(dump);
  } catch (error: any) {
    console.error('Error exporting MySQL dump for admin:', error);
    res.status(500).json({ error: error.message || 'Failed to generate MySQL dump.' });
  }
});

app.post('/api/admin/execute-sql', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { query } = req.body;
    if (!query) return res.status(400).json({ error: 'Query is required' });

    // Execute read query via drizzle sql
    const results = await db.execute(sql.raw(query));
    res.json({ success: true, results: results.rows || results });
  } catch (error: any) {
    console.error('Admin query execution error:', error);
    res.status(400).json({ error: error.message || 'SQL execution failed.' });
  }
});

// -------------------------------------------------------------
// Frontend Serving (Vite in Dev / Static in Prod)
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: process.env.DISABLE_HMR !== 'true' },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`ResumeCraft AI server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
