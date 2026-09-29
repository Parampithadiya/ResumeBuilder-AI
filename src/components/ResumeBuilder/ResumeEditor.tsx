import React, { useState } from 'react';
import {
  Sparkles,
  Save,
  Plus,
  Trash2,
  Briefcase,
  GraduationCap,
  FolderGit2,
  User,
  Wand2,
  Check,
  AlertCircle,
  Import,
  RefreshCw,
  History,
  BrainCircuit,
  FileCheck2,
  Linkedin,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';
import { ResumeData, WorkExperienceItem, EducationItem, ProjectItem } from '../../types/resume.ts';

interface ResumeEditorProps {
  resume: ResumeData;
  onChange: (updated: ResumeData) => void;
  onSave: () => Promise<void>;
  saving: boolean;
  saveSuccess: boolean;
  onOpenVersions: () => void;
  onOpenLinkedInSync?: () => void;
}

export const ResumeEditor: React.FC<ResumeEditorProps> = ({
  resume,
  onChange,
  onSave,
  saving,
  saveSuccess,
  onOpenVersions,
  onOpenLinkedInSync,
}) => {
  const { user, authFetch, signInWithGoogle } = useAuth();

  const [activeSection, setActiveSection] = useState<
    'ai' | 'personal' | 'experience' | 'skills' | 'education' | 'projects'
  >('ai');

  const [isGeneratingAi, setIsGeneratingAi] = useState<boolean>(false);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState<boolean>(false);
  const [isSuggestingSkills, setIsSuggestingSkills] = useState<boolean>(false);
  const [suggestedSkills, setSuggestedSkills] = useState<any>(null);
  const [skillRoleInput, setSkillRoleInput] = useState<string>('');
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiSuccess, setAiSuccess] = useState<string | null>(null);
  const [enhancingBulletIdx, setEnhancingBulletIdx] = useState<{ expIdx: number; bIdx: number } | null>(null);

  // Auto-fill from master profile
  const handleLoadProfile = async () => {
    if (!user) {
      signInWithGoogle();
      return;
    }
    try {
      const res = await authFetch('/api/profile');
      if (res.ok) {
        const data = await res.json();
        if (data.profile) {
          const p = data.profile;
          onChange({
            ...resume,
            personalInfo: {
              fullName: p.fullName || resume.personalInfo.fullName,
              email: p.email || resume.personalInfo.email,
              phone: p.phone || resume.personalInfo.phone,
              location: p.location || resume.personalInfo.location,
              linkedIn: p.linkedIn || resume.personalInfo.linkedIn,
              github: p.github || resume.personalInfo.github,
              portfolio: p.portfolio || resume.personalInfo.portfolio,
            },
            summary: resume.summary || p.bioSummary || '',
            workExperience:
              resume.workExperience.length === 0 && p.workHistory?.length > 0
                ? p.workHistory
                : resume.workExperience,
            education:
              resume.education.length === 0 && p.educationHistory?.length > 0
                ? p.educationHistory
                : resume.education,
          });
        }
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    }
  };

  // User Request Feature: Generate Professional Executive Summary using user's entered draft, experience, skills, and projects
  const handleGenerateSummary = async () => {
    const targetJob = (resume.targetJob || '').trim() || 'Software Engineer';
    if (!resume.targetJob) {
      onChange({ ...resume, targetJob });
    }

    setIsGeneratingSummary(true);
    setAiError(null);

    try {
      const res = await fetch('/api/gemini/generate-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userEnteredSummary: resume.summary,
          targetJob,
          jobDescription: resume.jobDescription,
          workExperience: resume.workExperience,
          skills: resume.skills,
          projects: resume.projects,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to generate summary');
      }

      const data = await res.json();
      if (data.summary) {
        onChange({ ...resume, summary: data.summary });
      }
    } catch (err: any) {
      console.error('Summary generation error:', err);
      setAiError(err.message || 'Error generating executive summary.');
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  // User Request Feature: Suggest hard & soft skills based on job description AND work experience
  const handleSuggestSkills = async (customRole?: string) => {
    const targetJob = (customRole || skillRoleInput || resume.targetJob || '').trim() || 'Software Engineer';
    if (!resume.targetJob) {
      onChange({ ...resume, targetJob });
    }

    setIsSuggestingSkills(true);
    setAiError(null);

    try {
      const currentSkills = [
        ...(resume.skills.technical || []),
        ...(resume.skills.tools || []),
        ...(resume.skills.soft || []),
      ];

      const res = await fetch('/api/gemini/suggest-skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetJob,
          jobDescription: resume.jobDescription,
          workExperience: resume.workExperience,
          currentSkills,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to suggest skills');
      }

      const data = await res.json();
      setSuggestedSkills(data.suggestions);
    } catch (err: any) {
      console.error('Suggest skills error:', err);
      setAiError(err.message || 'Error retrieving skill recommendations.');
    } finally {
      setIsSuggestingSkills(false);
    }
  };

  const handleAddSuggestedSkill = (category: 'technical' | 'tools' | 'soft', skillName: string) => {
    const current = resume.skills[category] || [];
    if (!current.includes(skillName)) {
      onChange({
        ...resume,
        skills: {
          ...resume.skills,
          [category]: [...current, skillName],
        },
      });
    }
  };

  const handleAddAllCategorySkills = (category: 'technical' | 'tools' | 'soft', items: Array<{ name: string }>) => {
    const names = (items || []).map((i) => i.name).filter(Boolean);
    const current = resume.skills[category] || [];
    const merged = Array.from(new Set([...current, ...names]));
    onChange({
      ...resume,
      skills: {
        ...resume.skills,
        [category]: merged,
      },
    });
  };

  const handleAddAllSuggestedSkills = () => {
    if (!suggestedSkills) return;
    const allHard = suggestedSkills.hardSkills?.map((s: any) => s.name) || [];
    const allTools = suggestedSkills.toolsAndTech?.map((s: any) => s.name) || [];
    const allSoft = suggestedSkills.softSkills?.map((s: any) => s.name) || [];

    onChange({
      ...resume,
      skills: {
        technical: Array.from(new Set([...(resume.skills.technical || []), ...allHard])),
        tools: Array.from(new Set([...(resume.skills.tools || []), ...allTools])),
        soft: Array.from(new Set([...(resume.skills.soft || []), ...allSoft])),
      },
    });
  };

  // Full AI Generation
  const handleGenerateFullAi = async (customRole?: string) => {
    const targetJob = (customRole || resume.targetJob || '').trim() || 'Software Engineer';
    if (!resume.targetJob) {
      onChange({ ...resume, targetJob });
    }

    setIsGeneratingAi(true);
    setAiError(null);
    setAiSuccess(null);

    try {
      const res = await fetch('/api/gemini/generate-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetJob,
          jobDescription: resume.jobDescription || '',
          userSummary: resume.summary || '',
          personalInfo: resume.personalInfo,
          workExperience: resume.workExperience || [],
          education: resume.education || [],
          existingSkills: [
            ...(resume.skills?.technical || []),
            ...(resume.skills?.tools || []),
            ...(resume.skills?.soft || []),
          ],
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'AI generation failed');
      }

      const result = await res.json();
      if (result.data) {
        const gen = result.data;
        onChange({
          ...resume,
          title: gen.title || `${targetJob} Resume`,
          targetJob: targetJob,
          summary: gen.summary || resume.summary,
          skills: {
            technical: gen.skills?.technical?.length ? gen.skills.technical : (resume.skills?.technical || []),
            tools: gen.skills?.tools?.length ? gen.skills.tools : (resume.skills?.tools || []),
            soft: gen.skills?.soft?.length ? gen.skills.soft : (resume.skills?.soft || []),
          },
          workExperience: gen.workExperience?.length ? gen.workExperience : resume.workExperience,
          education: gen.education?.length ? gen.education : resume.education,
          projects: gen.projects?.length ? gen.projects : resume.projects,
          certifications: gen.certifications?.length ? gen.certifications : resume.certifications,
        });
        setAiSuccess(`Full tailored resume generated for "${targetJob}"! Review tailored summary, impact bullets, and skills.`);
        setTimeout(() => setAiSuccess(null), 7000);
      }
    } catch (err: any) {
      console.error('AI generation error:', err);
      setAiError(err.message || 'Error communicating with AI engine.');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  // Single bullet enhance
  const handleEnhanceBullet = async (expIdx: number, bIdx: number) => {
    if (!user) {
      signInWithGoogle();
      return;
    }
    const currentBullet = resume.workExperience[expIdx].bulletPoints[bIdx];
    if (!currentBullet) return;

    setEnhancingBulletIdx({ expIdx, bIdx });
    try {
      const res = await authFetch('/api/gemini/enhance-bullets', {
        method: 'POST',
        body: JSON.stringify({
          role: resume.workExperience[expIdx].position,
          targetJob: resume.targetJob,
          bullets: [currentBullet],
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.bullets && data.bullets.length > 0) {
          const updatedWork = [...resume.workExperience];
          updatedWork[expIdx].bulletPoints[bIdx] = data.bullets[0];
          onChange({ ...resume, workExperience: updatedWork });
        }
      }
    } catch (err) {
      console.error('Enhance bullet error:', err);
    } finally {
      setEnhancingBulletIdx(null);
    }
  };

  const handleAddSkill = (category: 'technical' | 'tools' | 'soft', value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    const current = resume.skills[category] || [];
    if (!current.includes(trimmed)) {
      onChange({
        ...resume,
        skills: {
          ...resume.skills,
          [category]: [...current, trimmed],
        },
      });
    }
  };

  const handleRemoveSkill = (category: 'technical' | 'tools' | 'soft', skillToRemove: string) => {
    onChange({
      ...resume,
      skills: {
        ...resume.skills,
        [category]: (resume.skills[category] || []).filter((s) => s !== skillToRemove),
      },
    });
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 overflow-hidden">
      {/* Action Header */}
      <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 truncate">
          <input
            type="text"
            value={resume.title}
            onChange={(e) => onChange({ ...resume, title: e.target.value })}
            placeholder="Resume Title"
            className="text-sm font-bold text-slate-900 dark:text-white bg-transparent border-b border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-blue-500 focus:outline-none px-1 py-0.5"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Quick AI Tailor Button */}
          <button
            type="button"
            onClick={() => setActiveSection('ai')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeSection === 'ai'
                ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                : 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/40'
            }`}
            title="Open AI Tailor & Role Matching"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span className="hidden sm:inline">AI Tailor</span>
          </button>

          {/* Version History Button */}
          <button
            type="button"
            onClick={onOpenVersions}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
            title="View, Compare and Restore Versions"
          >
            <History className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">Versions</span>
          </button>

          {/* Sync to LinkedIn Profile */}
          {onOpenLinkedInSync && (
            <button
              type="button"
              onClick={onOpenLinkedInSync}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-[#0077b5] dark:text-[#38a0dc] bg-blue-50/80 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-lg transition-colors cursor-pointer"
              title="Export finalized resume content directly back to your LinkedIn profile via API"
            >
              <Linkedin className="w-3.5 h-3.5 fill-current" />
              <span className="hidden md:inline">Sync LinkedIn</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleLoadProfile}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
            title="Auto-fill details from your Master Career Profile"
          >
            <Import className="w-3.5 h-3.5" />
            <span>Load Profile</span>
          </button>

          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            {saving ? (
              <span>Saving...</span>
            ) : saveSuccess ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Save</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Editor Navigation Bar */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xs px-3 py-1.5 flex items-center gap-1 overflow-x-auto text-xs shrink-0">
        <button
          onClick={() => setActiveSection('ai')}
          className={`px-3 py-1.5 rounded-md font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeSection === 'ai'
              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <BrainCircuit className="w-3.5 h-3.5 text-blue-600" />
          <span>Job & AI Skills</span>
        </button>

        <button
          onClick={() => setActiveSection('personal')}
          className={`px-3 py-1.5 rounded-md font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeSection === 'personal'
              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>Contact</span>
        </button>

        <button
          onClick={() => setActiveSection('experience')}
          className={`px-3 py-1.5 rounded-md font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeSection === 'experience'
              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" />
          <span>Experience ({resume.workExperience?.length || 0})</span>
        </button>

        <button
          onClick={() => setActiveSection('skills')}
          className={`px-3 py-1.5 rounded-md font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeSection === 'skills'
              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Wand2 className="w-3.5 h-3.5" />
          <span>Skills</span>
        </button>

        <button
          onClick={() => setActiveSection('education')}
          className={`px-3 py-1.5 rounded-md font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeSection === 'education'
              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          <span>Education</span>
        </button>

        <button
          onClick={() => setActiveSection('projects')}
          className={`px-3 py-1.5 rounded-md font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeSection === 'projects'
              ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <FolderGit2 className="w-3.5 h-3.5" />
          <span>Projects</span>
        </button>
      </div>

      {/* Editor Content Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {aiError && (
          <div className="p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg flex items-center gap-2 text-xs text-red-700 dark:text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{aiError}</span>
          </div>
        )}

        {/* SECTION 1: AI GENERATOR & TARGET JOB */}
        {activeSection === 'ai' && (
          <div className="space-y-5">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/30 p-5 rounded-xl border border-blue-200/60 dark:border-blue-900/40 space-y-3.5">
              <div className="flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Job Specification & AI Career Optimization
                </h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Provide the role you want and paste the job posting. Gemini analyzes both the job requirements and your actual background to extract tailored hard and soft skills, synthesize an authoritative summary, and format your accomplishments with natural human phrasing.
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  Target Job Title *
                </label>
                <input
                  type="text"
                  required
                  value={resume.targetJob}
                  onChange={(e) => onChange({ ...resume, targetJob: e.target.value })}
                  placeholder="e.g. Senior Full-Stack Engineer, Lead Product Manager"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className="text-[11px] text-slate-500">Quick Roles:</span>
                  {[
                    'Software Engineer',
                    'Frontend Developer',
                    'Full-Stack Developer',
                    'Product Manager',
                    'Data Scientist',
                    'DevOps Engineer',
                  ].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => onChange({ ...resume, targetJob: r })}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-slate-700 dark:text-slate-300 font-medium transition-colors cursor-pointer"
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  Job Description / Requirements (Pasted from Job Post)
                </label>
                <textarea
                  rows={4}
                  value={resume.jobDescription}
                  onChange={(e) => onChange({ ...resume, jobDescription: e.target.value })}
                  placeholder="Paste the key responsibilities, qualifications, and requirements from the job posting..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Status Banners */}
              {aiSuccess && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{aiSuccess}</span>
                </div>
              )}

              {aiError && (
                <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-xs text-rose-800 dark:text-rose-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{aiError}</span>
                </div>
              )}

              {/* Action Buttons Row */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => handleSuggestSkills()}
                  disabled={isSuggestingSkills}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer"
                >
                  <Wand2 className={`w-3.5 h-3.5 ${isSuggestingSkills ? 'animate-spin' : ''}`} />
                  <span>{isSuggestingSkills ? 'Analyzing Background...' : 'Suggest Relevant Hard & Soft Skills'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleGenerateFullAi()}
                  disabled={isGeneratingAi}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer"
                  title="Generate a fully customized resume tailored to your target role"
                >
                  <Sparkles className={`w-3.5 h-3.5 ${isGeneratingAi ? 'animate-spin text-amber-300' : ''}`} />
                  <span>{isGeneratingAi ? 'Tailoring Resume with AI...' : 'Generate Full Tailored Resume'}</span>
                </button>
              </div>
            </div>

            {/* User Request Feature: Hard & Soft Skills Suggestions from Job + Experience */}
            {suggestedSkills && (
              <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Wand2 className="w-4 h-4 text-emerald-600" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                      Recommended Hard & Soft Skills (Based on Experience & Role)
                    </h4>
                  </div>
                  <button
                    onClick={() => {
                      // Add all suggested
                      const allHard = suggestedSkills.hardSkills?.map((s: any) => s.name) || [];
                      const allTools = suggestedSkills.toolsAndTech?.map((s: any) => s.name) || [];
                      const allSoft = suggestedSkills.softSkills?.map((s: any) => s.name) || [];

                      onChange({
                        ...resume,
                        skills: {
                          technical: Array.from(new Set([...(resume.skills.technical || []), ...allHard])),
                          tools: Array.from(new Set([...(resume.skills.tools || []), ...allTools])),
                          soft: Array.from(new Set([...(resume.skills.soft || []), ...allSoft])),
                        },
                      });
                    }}
                    className="text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
                  >
                    + Add All to Resume
                  </button>
                </div>

                {/* Hard Skills */}
                {suggestedSkills.hardSkills?.length > 0 && (
                  <div>
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                      Suggested Hard & Technical Skills:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {suggestedSkills.hardSkills.map((item: any, idx: number) => {
                        const isAdded = resume.skills.technical?.includes(item.name);
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleAddSkill('technical', item.name)}
                            disabled={isAdded}
                            className={`text-xs px-2.5 py-1 rounded-lg border flex items-center gap-1.5 transition-all cursor-pointer ${
                              isAdded
                                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-transparent cursor-default'
                                : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 hover:scale-105'
                            }`}
                            title={item.reason}
                          >
                            <span>{isAdded ? '✓' : '+'}</span>
                            <span className="font-medium">{item.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Soft Skills */}
                {suggestedSkills.softSkills?.length > 0 && (
                  <div>
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                      Suggested Leadership & Soft Skills:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {suggestedSkills.softSkills.map((item: any, idx: number) => {
                        const isAdded = resume.skills.soft?.includes(item.name);
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleAddSkill('soft', item.name)}
                            disabled={isAdded}
                            className={`text-xs px-2.5 py-1 rounded-lg border flex items-center gap-1.5 transition-all cursor-pointer ${
                              isAdded
                                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-transparent cursor-default'
                                : 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200 hover:scale-105'
                            }`}
                            title={item.reason}
                          >
                            <span>{isAdded ? '✓' : '+'}</span>
                            <span className="font-medium">{item.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Tools & Tech */}
                {suggestedSkills.toolsAndTech?.length > 0 && (
                  <div>
                    <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                      Suggested Tools, Cloud & Frameworks:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {suggestedSkills.toolsAndTech.map((item: any, idx: number) => {
                        const isAdded = resume.skills.tools?.includes(item.name);
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleAddSkill('tools', item.name)}
                            disabled={isAdded}
                            className={`text-xs px-2.5 py-1 rounded-lg border flex items-center gap-1.5 transition-all cursor-pointer ${
                              isAdded
                                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-transparent cursor-default'
                                : 'bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-200 hover:scale-105'
                            }`}
                          >
                            <span>{isAdded ? '✓' : '+'}</span>
                            <span className="font-medium">{item.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* User Request Feature: Professional Executive Summary Synthesis */}
            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  Professional Executive Summary
                </label>
                <button
                  type="button"
                  onClick={handleGenerateSummary}
                  disabled={isGeneratingSummary || !resume.targetJob}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900 text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto"
                >
                  <Sparkles className={`w-3.5 h-3.5 ${isGeneratingSummary ? 'animate-spin' : ''}`} />
                  <span>{isGeneratingSummary ? 'Synthesizing...' : 'AI Synthesize from Experience, Skills & Draft'}</span>
                </button>
              </div>

              <textarea
                rows={4}
                value={resume.summary}
                onChange={(e) => onChange({ ...resume, summary: e.target.value })}
                placeholder="Enter your summary draft or click 'AI Synthesize' to generate an executive overview based on your work milestones, skills, and projects..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500 leading-relaxed"
              />
            </div>
          </div>
        )}

        {/* SECTION 2: PERSONAL & LINKS */}
        {activeSection === 'personal' && (
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Personal Information & Online Profiles
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={resume.personalInfo.fullName}
                  onChange={(e) =>
                    onChange({
                      ...resume,
                      personalInfo: { ...resume.personalInfo, fullName: e.target.value },
                    })
                  }
                  placeholder="e.g. John Doe"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={resume.personalInfo.email}
                  onChange={(e) =>
                    onChange({
                      ...resume,
                      personalInfo: { ...resume.personalInfo, email: e.target.value },
                    })
                  }
                  placeholder="john.doe@example.com"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={resume.personalInfo.phone}
                  onChange={(e) =>
                    onChange({
                      ...resume,
                      personalInfo: { ...resume.personalInfo, phone: e.target.value },
                    })
                  }
                  placeholder="+1 (555) 123-4567"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Location (City, State / Country)
                </label>
                <input
                  type="text"
                  value={resume.personalInfo.location}
                  onChange={(e) =>
                    onChange({
                      ...resume,
                      personalInfo: { ...resume.personalInfo, location: e.target.value },
                    })
                  }
                  placeholder="Seattle, WA"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  LinkedIn URL
                </label>
                <input
                  type="text"
                  value={resume.personalInfo.linkedIn || ''}
                  onChange={(e) =>
                    onChange({
                      ...resume,
                      personalInfo: { ...resume.personalInfo, linkedIn: e.target.value },
                    })
                  }
                  placeholder="linkedin.com/in/username"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  GitHub Profile URL
                </label>
                <input
                  type="text"
                  value={resume.personalInfo.github || ''}
                  onChange={(e) =>
                    onChange({
                      ...resume,
                      personalInfo: { ...resume.personalInfo, github: e.target.value },
                    })
                  }
                  placeholder="github.com/username"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Portfolio Website / Blog
                </label>
                <input
                  type="text"
                  value={resume.personalInfo.portfolio || ''}
                  onChange={(e) =>
                    onChange({
                      ...resume,
                      personalInfo: { ...resume.personalInfo, portfolio: e.target.value },
                    })
                  }
                  placeholder="https://mywork.dev"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>
        )}

        {/* SECTION 3: WORK EXPERIENCE */}
        {activeSection === 'experience' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Work Experience ({resume.workExperience.length})
              </h3>
              <button
                type="button"
                onClick={() => {
                  const newItem: WorkExperienceItem = {
                    id: Date.now().toString(),
                    company: '',
                    position: '',
                    location: '',
                    startDate: '',
                    endDate: 'Present',
                    current: true,
                    bulletPoints: [''],
                  };
                  onChange({
                    ...resume,
                    workExperience: [newItem, ...resume.workExperience],
                  });
                }}
                className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Position</span>
              </button>
            </div>

            {resume.workExperience.map((exp, expIdx) => (
              <div
                key={exp.id || expIdx}
                className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3 relative shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => {
                    const updated = resume.workExperience.filter((_, i) => i !== expIdx);
                    onChange({ ...resume, workExperience: updated });
                  }}
                  className="absolute top-3 right-3 text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                  title="Delete role"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-8">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5">
                      Position / Title *
                    </label>
                    <input
                      type="text"
                      value={exp.position}
                      onChange={(e) => {
                        const updated = [...resume.workExperience];
                        updated[expIdx].position = e.target.value;
                        onChange({ ...resume, workExperience: updated });
                      }}
                      placeholder="e.g. Senior Software Engineer"
                      className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) => {
                        const updated = [...resume.workExperience];
                        updated[expIdx].company = e.target.value;
                        onChange({ ...resume, workExperience: updated });
                      }}
                      placeholder="e.g. Stripe, Google, Startup"
                      className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5">
                      Start Date
                    </label>
                    <input
                      type="text"
                      value={exp.startDate}
                      onChange={(e) => {
                        const updated = [...resume.workExperience];
                        updated[expIdx].startDate = e.target.value;
                        onChange({ ...resume, workExperience: updated });
                      }}
                      placeholder="e.g. Mar 2021"
                      className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5">
                      End Date
                    </label>
                    <input
                      type="text"
                      disabled={exp.current}
                      value={exp.current ? 'Present' : exp.endDate}
                      onChange={(e) => {
                        const updated = [...resume.workExperience];
                        updated[expIdx].endDate = e.target.value;
                        onChange({ ...resume, workExperience: updated });
                      }}
                      placeholder="e.g. Present"
                      className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white disabled:opacity-50"
                    />
                  </div>

                  <div className="flex items-center pt-4">
                    <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={exp.current}
                        onChange={(e) => {
                          const updated = [...resume.workExperience];
                          updated[expIdx].current = e.target.checked;
                          if (e.target.checked) updated[expIdx].endDate = 'Present';
                          onChange({ ...resume, workExperience: updated });
                        }}
                        className="rounded border-slate-300 text-blue-600"
                      />
                      <span>Current Role</span>
                    </label>
                  </div>
                </div>

                {/* Bullet Points */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      Impact Bullet Points
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = [...resume.workExperience];
                        updated[expIdx].bulletPoints.push('');
                        onChange({ ...resume, workExperience: updated });
                      }}
                      className="text-[11px] text-blue-600 dark:text-blue-400 font-medium hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Bullet</span>
                    </button>
                  </div>

                  {exp.bulletPoints.map((bp, bIdx) => (
                    <div key={bIdx} className="flex items-start gap-2">
                      <textarea
                        rows={2}
                        value={bp}
                        onChange={(e) => {
                          const updated = [...resume.workExperience];
                          updated[expIdx].bulletPoints[bIdx] = e.target.value;
                          onChange({ ...resume, workExperience: updated });
                        }}
                        placeholder="Accomplished [X], measured by [Y], by doing [Z]..."
                        className="flex-1 px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                      />

                      <button
                        type="button"
                        onClick={() => handleEnhanceBullet(expIdx, bIdx)}
                        disabled={
                          enhancingBulletIdx?.expIdx === expIdx &&
                          enhancingBulletIdx?.bIdx === bIdx
                        }
                        className="p-1.5 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-600 dark:text-blue-400 rounded border border-blue-200 dark:border-blue-900 transition-colors cursor-pointer"
                        title="AI Enhance & Humanize tone"
                      >
                        <Sparkles
                          className={`w-3.5 h-3.5 ${
                            enhancingBulletIdx?.expIdx === expIdx &&
                            enhancingBulletIdx?.bIdx === bIdx
                              ? 'animate-spin'
                              : ''
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const updated = [...resume.workExperience];
                          updated[expIdx].bulletPoints.splice(bIdx, 1);
                          onChange({ ...resume, workExperience: updated });
                        }}
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        title="Delete bullet"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* SECTION 4: SKILLS */}
        {activeSection === 'skills' && (
          <div className="space-y-4">
            {/* AI Skill Suggestions & ATS Keyword Recommender Card */}
            <div className="p-4 bg-gradient-to-br from-blue-50/80 via-white to-indigo-50/50 dark:from-slate-850 dark:via-slate-900 dark:to-indigo-950/30 border border-blue-200/80 dark:border-blue-900/60 rounded-xl space-y-3.5 shadow-2xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-blue-600 text-white shadow-xs">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      AI Smart Skill Recommender & ATS Keyword Matcher
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Extract in-demand technical proficiencies, frameworks, and leadership traits tailored to your target role.
                    </p>
                  </div>
                </div>
                <span className="hidden sm:inline-flex text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                  AI Powered
                </span>
              </div>

              {/* Role Input and Action */}
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1">
                  <input
                    type="text"
                    value={skillRoleInput || resume.targetJob}
                    onChange={(e) => {
                      setSkillRoleInput(e.target.value);
                      if (!resume.targetJob) {
                        onChange({ ...resume, targetJob: e.target.value });
                      }
                    }}
                    placeholder="Enter target role (e.g. Senior Full-Stack Engineer, Frontend Developer, DevOps Specialist)"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleSuggestSkills(skillRoleInput || resume.targetJob)}
                  disabled={isSuggestingSkills}
                  className="flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors shadow-xs disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  {isSuggestingSkills ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Analyzing Skills...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Suggest In-Demand Skills</span>
                    </>
                  )}
                </button>
              </div>

              {/* Quick Role Preset Chips */}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1">Popular:</span>
                {[
                  'Full-Stack Developer',
                  'Frontend Engineer',
                  'Backend Engineer',
                  'DevOps & Cloud',
                  'Data Scientist',
                  'Product Manager',
                ].map((presetRole) => (
                  <button
                    key={presetRole}
                    type="button"
                    onClick={() => {
                      setSkillRoleInput(presetRole);
                      onChange({ ...resume, targetJob: presetRole });
                      handleSuggestSkills(presetRole);
                    }}
                    className="px-2 py-0.5 text-[11px] rounded-md bg-slate-100 hover:bg-blue-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer border border-slate-200 dark:border-slate-700/80"
                  >
                    + {presetRole}
                  </button>
                ))}
              </div>

              {/* Error Notification if any */}
              {aiError && (
                <div className="p-2.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg flex items-center gap-2 text-xs text-red-600 dark:text-red-400">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{aiError}</span>
                </div>
              )}

              {/* Suggested Skills Results Display */}
              {suggestedSkills && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Recommended Skills for{' '}
                      <span className="text-blue-600 dark:text-blue-400">
                        {skillRoleInput || resume.targetJob || 'Your Role'}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={handleAddAllSuggestedSkills}
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add All Recommendations</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {/* Hard / Technical */}
                    <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                          Technical & Core
                        </span>
                        {suggestedSkills.hardSkills?.length > 0 && (
                          <button
                            type="button"
                            onClick={() => handleAddAllCategorySkills('technical', suggestedSkills.hardSkills)}
                            className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                          >
                            Add All
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {suggestedSkills.hardSkills?.map((item: any, idx: number) => {
                          const isAdded = resume.skills.technical?.includes(item.name);
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleAddSuggestedSkill('technical', item.name)}
                              disabled={isAdded}
                              title={item.reason || item.category}
                              className={`px-2 py-1 text-xs rounded-md font-medium transition-all flex items-center gap-1 cursor-pointer ${
                                isAdded
                                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 cursor-default'
                                  : 'bg-slate-100 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              {isAdded ? <Check className="w-3 h-3 text-emerald-600" /> : <Plus className="w-3 h-3 text-blue-600" />}
                              <span>{item.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Tools & Tech */}
                    <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                          Tools & Platforms
                        </span>
                        {suggestedSkills.toolsAndTech?.length > 0 && (
                          <button
                            type="button"
                            onClick={() => handleAddAllCategorySkills('tools', suggestedSkills.toolsAndTech)}
                            className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                          >
                            Add All
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {suggestedSkills.toolsAndTech?.map((item: any, idx: number) => {
                          const isAdded = resume.skills.tools?.includes(item.name);
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleAddSuggestedSkill('tools', item.name)}
                              disabled={isAdded}
                              title={item.reason || item.category}
                              className={`px-2 py-1 text-xs rounded-md font-medium transition-all flex items-center gap-1 cursor-pointer ${
                                isAdded
                                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 cursor-default'
                                  : 'bg-slate-100 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              {isAdded ? <Check className="w-3 h-3 text-emerald-600" /> : <Plus className="w-3 h-3 text-blue-600" />}
                              <span>{item.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Soft Skills */}
                    <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                          Leadership & Soft Skills
                        </span>
                        {suggestedSkills.softSkills?.length > 0 && (
                          <button
                            type="button"
                            onClick={() => handleAddAllCategorySkills('soft', suggestedSkills.softSkills)}
                            className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                          >
                            Add All
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {suggestedSkills.softSkills?.map((item: any, idx: number) => {
                          const isAdded = resume.skills.soft?.includes(item.name);
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleAddSuggestedSkill('soft', item.name)}
                              disabled={isAdded}
                              title={item.reason || item.category}
                              className={`px-2 py-1 text-xs rounded-md font-medium transition-all flex items-center gap-1 cursor-pointer ${
                                isAdded
                                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 cursor-default'
                                  : 'bg-slate-100 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              {isAdded ? <Check className="w-3 h-3 text-emerald-600" /> : <Plus className="w-3 h-3 text-blue-600" />}
                              <span>{item.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Categorized Skills Taxonomy Card */}
            <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Active Resume Skills Taxonomy
              </h3>

              {/* Technical Skills */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Technical Skills (Languages, Frameworks, Architecture)
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {resume.skills.technical?.map((skill, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                    >
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill('technical', skill)}
                        className="hover:text-red-500 cursor-pointer ml-0.5"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  {(!resume.skills.technical || resume.skills.technical.length === 0) && (
                    <span className="text-xs text-slate-400 italic">No technical skills added yet.</span>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Type and press Enter (e.g. TypeScript, React, Node.js, Go)"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill('technical', e.currentTarget.value);
                      e.currentTarget.value = '';
                    }
                  }}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              {/* Tools & Platforms */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Tools & Platforms (Databases, Cloud, DevOps)
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {resume.skills.tools?.map((tool, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                    >
                      <span>{tool}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill('tools', tool)}
                        className="hover:text-red-500 cursor-pointer ml-0.5"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  {(!resume.skills.tools || resume.skills.tools.length === 0) && (
                    <span className="text-xs text-slate-400 italic">No tools or platforms added yet.</span>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Type and press Enter (e.g. MySQL, PostgreSQL, Docker, AWS, Kubernetes)"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill('tools', e.currentTarget.value);
                      e.currentTarget.value = '';
                    }
                  }}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>

              {/* Soft Skills & Methodologies */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Leadership & Methodologies
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {resume.skills.soft?.map((soft, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
                    >
                      <span>{soft}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill('soft', soft)}
                        className="hover:text-red-500 cursor-pointer ml-0.5"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  {(!resume.skills.soft || resume.skills.soft.length === 0) && (
                    <span className="text-xs text-slate-400 italic">No leadership or soft skills added yet.</span>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Type and press Enter (e.g. Agile/Scrum, Incident Management, Team Mentorship)"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill('soft', e.currentTarget.value);
                      e.currentTarget.value = '';
                    }
                  }}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>
        )}

        {/* SECTION 5: EDUCATION */}
        {activeSection === 'education' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Education & Degrees
              </h3>
              <button
                type="button"
                onClick={() => {
                  const newItem: EducationItem = {
                    id: Date.now().toString(),
                    institution: '',
                    degree: '',
                    fieldOfStudy: '',
                    startDate: '',
                    endDate: '',
                  };
                  onChange({ ...resume, education: [newItem, ...resume.education] });
                }}
                className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Education</span>
              </button>
            </div>

            {resume.education.map((edu, idx) => (
              <div
                key={edu.id || idx}
                className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3 relative shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => {
                    const updated = resume.education.filter((_, i) => i !== idx);
                    onChange({ ...resume, education: updated });
                  }}
                  className="absolute top-3 right-3 text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-8">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5">
                      Institution / University *
                    </label>
                    <input
                      type="text"
                      value={edu.institution}
                      onChange={(e) => {
                        const updated = [...resume.education];
                        updated[idx].institution = e.target.value;
                        onChange({ ...resume, education: updated });
                      }}
                      placeholder="e.g. Stanford University"
                      className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5">
                      Degree & Major *
                    </label>
                    <input
                      type="text"
                      value={edu.degree}
                      onChange={(e) => {
                        const updated = [...resume.education];
                        updated[idx].degree = e.target.value;
                        onChange({ ...resume, education: updated });
                      }}
                      placeholder="e.g. B.S. in Computer Science"
                      className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5">
                      Dates
                    </label>
                    <input
                      type="text"
                      value={`${edu.startDate || ''} – ${edu.endDate || ''}`.trim()}
                      onChange={(e) => {
                        const parts = e.target.value.split('–');
                        const updated = [...resume.education];
                        updated[idx].startDate = parts[0]?.trim() || '';
                        updated[idx].endDate = parts[1]?.trim() || '';
                        onChange({ ...resume, education: updated });
                      }}
                      placeholder="2018 – 2022"
                      className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5">
                      GPA / Honors (Optional)
                    </label>
                    <input
                      type="text"
                      value={edu.gpa || ''}
                      onChange={(e) => {
                        const updated = [...resume.education];
                        updated[idx].gpa = e.target.value;
                        onChange({ ...resume, education: updated });
                      }}
                      placeholder="e.g. 3.9 / Cum Laude"
                      className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* SECTION 6: PROJECTS */}
        {activeSection === 'projects' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Projects & Open Source
              </h3>
              <button
                type="button"
                onClick={() => {
                  const newItem: ProjectItem = {
                    id: Date.now().toString(),
                    name: '',
                    description: '',
                    technologies: [],
                    link: '',
                  };
                  onChange({ ...resume, projects: [newItem, ...(resume.projects || [])] });
                }}
                className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Project</span>
              </button>
            </div>

            {resume.projects?.map((proj, pIdx) => (
              <div
                key={proj.id || pIdx}
                className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3 relative shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => {
                    const updated = resume.projects.filter((_, i) => i !== pIdx);
                    onChange({ ...resume, projects: updated });
                  }}
                  className="absolute top-3 right-3 text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-8">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5">
                      Project Name *
                    </label>
                    <input
                      type="text"
                      value={proj.name}
                      onChange={(e) => {
                        const updated = [...resume.projects];
                        updated[pIdx].name = e.target.value;
                        onChange({ ...resume, projects: updated });
                      }}
                      placeholder="e.g. Distributed Task Scheduler"
                      className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5">
                      GitHub or Demo URL
                    </label>
                    <input
                      type="text"
                      value={proj.link || ''}
                      onChange={(e) => {
                        const updated = [...resume.projects];
                        updated[pIdx].link = e.target.value;
                        onChange({ ...resume, projects: updated });
                      }}
                      placeholder="https://github.com/user/project"
                      className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5">
                    Description & Impact
                  </label>
                  <textarea
                    rows={2}
                    value={proj.description}
                    onChange={(e) => {
                      const updated = [...resume.projects];
                      updated[pIdx].description = e.target.value;
                      onChange({ ...resume, projects: updated });
                    }}
                    placeholder="Built a high-performance scheduler handling 100k events/sec..."
                    className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5">
                    Technologies (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={proj.technologies?.join(', ') || ''}
                    onChange={(e) => {
                      const updated = [...resume.projects];
                      updated[pIdx].technologies = e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean);
                      onChange({ ...resume, projects: updated });
                    }}
                    placeholder="e.g. Go, Redis, Docker, gRPC"
                    className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
