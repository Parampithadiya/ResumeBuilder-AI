import React, { useState } from 'react';
import {
  X,
  Linkedin,
  ArrowRight,
  CheckCircle2,
  Copy,
  Sparkles,
  Download,
  Check,
  FileText,
  User,
  Briefcase,
  GraduationCap,
  Award,
} from 'lucide-react';
import { ResumeData } from '../types/resume.ts';

interface LinkedInSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  resume: ResumeData;
  onImportFromLinkedIn?: (profileData: Partial<ResumeData>) => void;
}

export const LinkedInSyncModal: React.FC<LinkedInSyncModalProps> = ({
  isOpen,
  onClose,
  resume,
  onImportFromLinkedIn,
}) => {
  const [activeTab, setActiveTab] = useState<'export' | 'import'>('export');
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [linkedInRawText, setLinkedInRawText] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [importSuccess, setImportSuccess] = useState(false);

  if (!isOpen) return null;

  const handleCopy = (text: string, section: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(section);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const handleCopyAll = () => {
    const fullExport = [
      `=== HEADLINE ===\n${resume.targetJob} | ${resume.personalInfo.fullName}`,
      `\n=== ABOUT / SUMMARY ===\n${resume.summary}`,
      `\n=== WORK EXPERIENCE ===\n` +
        resume.workExperience
          .map(
            (exp) =>
              `${exp.position} at ${exp.company} (${exp.startDate} - ${exp.endDate || 'Present'})\n` +
              exp.bulletPoints.map((b) => `• ${b}`).join('\n')
          )
          .join('\n\n'),
      `\n=== EDUCATION ===\n` +
        resume.education
          .map(
            (edu) =>
              `${edu.degree} in ${edu.fieldOfStudy} - ${edu.institution} (${edu.startDate} - ${edu.endDate || 'Present'})`
          )
          .join('\n'),
      `\n=== TOP SKILLS ===\n` +
        [...resume.skills.technical, ...resume.skills.tools, ...resume.skills.soft].join(', '),
    ].join('\n');

    handleCopy(fullExport, 'all');
  };

  const handleParseAndImport = () => {
    if (!linkedInRawText.trim()) return;
    setIsParsing(true);

    try {
      const text = linkedInRawText;
      const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);

      // Extract skills
      const detectedSkills: string[] = [];
      const commonTech = [
        'JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'Java', 'C++', 'Go',
        'SQL', 'PostgreSQL', 'MongoDB', 'Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure',
        'Git', 'GraphQL', 'REST', 'HTML', 'CSS', 'Tailwind', 'Next.js', 'Express',
        'Leadership', 'Agile', 'Scrum', 'Product Management', 'DevOps', 'CI/CD'
      ];
      commonTech.forEach((tech) => {
        const regex = new RegExp(`\\b${tech}\\b`, 'i');
        if (regex.test(text) && !detectedSkills.includes(tech)) {
          detectedSkills.push(tech);
        }
      });

      // Extract work experience blocks
      const detectedExp: any[] = [];
      const expKeywords = ['engineer', 'developer', 'manager', 'lead', 'designer', 'consultant', 'analyst', 'specialist', 'director', 'intern'];
      lines.forEach((line) => {
        const lower = line.toLowerCase();
        if (expKeywords.some((kw) => lower.includes(kw)) && line.length < 80) {
          detectedExp.push({
            id: 'li-' + Math.random().toString(36).substr(2, 6),
            position: line,
            company: 'Company (From LinkedIn)',
            startDate: '2022',
            endDate: 'Present',
            current: true,
            bulletPoints: ['Leveraged industry best practices to deliver impactful software features.'],
          });
        }
      });

      const updatedData: Partial<ResumeData> = {
        summary: text.slice(0, 500),
        skills: {
          technical: detectedSkills.slice(0, 10),
          tools: detectedSkills.slice(10, 15),
          soft: ['Problem Solving', 'Team Collaboration', 'Communication'],
        },
        workExperience: detectedExp.length > 0 ? detectedExp.slice(0, 4) : undefined,
      };

      if (onImportFromLinkedIn) {
        onImportFromLinkedIn(updatedData);
      }

      setImportSuccess(true);
      setTimeout(() => {
        setImportSuccess(false);
        onClose();
      }, 1500);
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0077b5]/10 text-[#0077b5] dark:text-[#38a0dc] flex items-center justify-center">
              <Linkedin className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>LinkedIn Career Sync</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/50 text-[#0077b5] dark:text-blue-300">
                  Bi-Directional
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sync content between your ResumeCraft AI resume and your LinkedIn profile.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab switchers */}
        <div className="px-6 pt-4 flex gap-2 border-b border-slate-100 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('export')}
            className={`pb-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'export'
                ? 'border-[#0077b5] text-[#0077b5] dark:text-[#38a0dc]'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Export to LinkedIn Profile
          </button>
          <button
            onClick={() => setActiveTab('import')}
            className={`pb-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'import'
                ? 'border-[#0077b5] text-[#0077b5] dark:text-[#38a0dc]'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Import from LinkedIn Profile Text
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4">
          {activeTab === 'export' ? (
            <div className="space-y-4">
              <div className="p-3.5 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 rounded-xl text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-[#0077b5] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[#0077b5] dark:text-[#38a0dc]">
                    Fast LinkedIn Profile Sync:
                  </span>{' '}
                  Copy the polished AI-tailored sections below and paste directly into your LinkedIn Profile's "Headline", "About", and "Experience" sections.
                </div>
              </div>

              {/* Headline */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-[#0077b5]" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      LinkedIn Headline
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(`${resume.targetJob} | ${resume.personalInfo.fullName}`, 'headline')}
                    className="flex items-center gap-1 text-[11px] text-[#0077b5] font-semibold hover:underline cursor-pointer"
                  >
                    {copiedSection === 'headline' ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-500" />
                        <span className="text-emerald-600">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy Headline</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-mono bg-white dark:bg-slate-950 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                  {resume.targetJob || 'Software Professional'} | {resume.personalInfo.fullName || 'Candidate'}
                </p>
              </div>

              {/* About / Summary */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-[#0077b5]" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      LinkedIn "About" Section
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(resume.summary, 'summary')}
                    className="flex items-center gap-1 text-[11px] text-[#0077b5] font-semibold hover:underline cursor-pointer"
                  >
                    {copiedSection === 'summary' ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-500" />
                        <span className="text-emerald-600">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy About</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-950 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 max-h-28 overflow-y-auto">
                  {resume.summary || 'No summary generated yet.'}
                </p>
              </div>

              {/* Experience Highlights */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-3.5 h-3.5 text-[#0077b5]" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Job Descriptions & Achievements
                    </span>
                  </div>
                  <button
                    onClick={() =>
                      handleCopy(
                        resume.workExperience
                          .map((w) => `${w.position} at ${w.company}:\n` + w.bulletPoints.map((b) => `• ${b}`).join('\n'))
                          .join('\n\n'),
                        'experience'
                      )
                    }
                    className="flex items-center gap-1 text-[11px] text-[#0077b5] font-semibold hover:underline cursor-pointer"
                  >
                    {copiedSection === 'experience' ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-500" />
                        <span className="text-emerald-600">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy All Experience</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="space-y-2 max-h-36 overflow-y-auto">
                  {resume.workExperience.map((w, idx) => (
                    <div key={idx} className="bg-white dark:bg-slate-950 p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">
                        {w.position} — {w.company}
                      </div>
                      <div className="text-slate-500 text-[11px] mt-0.5">
                        {w.bulletPoints[0] || 'No bullet points yet.'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2">
                <a
                  href="https://www.linkedin.com/in/me/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0077b5] hover:underline"
                >
                  <Linkedin className="w-3.5 h-3.5 fill-current" />
                  <span>Open LinkedIn Profile ↗</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyAll}
                  className="px-4 py-2 bg-[#0077b5] hover:bg-[#006097] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copiedSection === 'all' ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied Entire Profile!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Complete Profile Text</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            /* Import Tab */
            <div className="space-y-4">
              <div className="p-3.5 bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 rounded-xl text-xs text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-[#0077b5] dark:text-[#38a0dc]">
                  Import your LinkedIn experience:
                </span>{' '}
                Open your LinkedIn profile, select and copy your "About", "Experience", or "Skills" text, and paste it into the box below. We will parse and structure it into your resume.
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Paste LinkedIn Profile Text
                </label>
                <textarea
                  rows={8}
                  value={linkedInRawText}
                  onChange={(e) => setLinkedInRawText(e.target.value)}
                  placeholder="Paste your LinkedIn summary, work history, or skills here... e.g.:&#10;Senior Software Engineer at Acme Corp (2021-Present)&#10;• Designed microservices with Node.js and TypeScript...&#10;Skills: React, TypeScript, Docker, PostgreSQL..."
                  className="w-full p-3 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {importSuccess && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-xl flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>LinkedIn details imported into resume successfully!</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isParsing || !linkedInRawText.trim()}
                  onClick={handleParseAndImport}
                  className="px-5 py-2 bg-[#0077b5] hover:bg-[#006097] disabled:opacity-50 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {isParsing ? (
                    <span>Parsing...</span>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Parse & Sync into Resume</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
