import React, { useState } from 'react';
import { X, Linkedin, Check, Copy, ExternalLink, ShieldCheck, Loader2, Sparkles, Code2, Eye, RefreshCw, CheckCircle2 } from 'lucide-react';
import { ResumeData } from '../types/resume.ts';
import { useAuth } from '../context/AuthContext.tsx';

interface LinkedInSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  resume: ResumeData;
}

export const LinkedInSyncModal: React.FC<LinkedInSyncModalProps> = ({ isOpen, onClose, resume }) => {
  const { authFetch } = useAuth();
  const [syncing, setSyncing] = useState(false);
  const [synced, setSynced] = useState(false);
  const [syncDetails, setSyncDetails] = useState<any>(null);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'preview' | 'apiPayload'>('preview');

  if (!isOpen) return null;

  // Formatted LinkedIn fields
  const linkedinHeadline = `${resume.targetJob} | ${resume.skills.technical?.slice(0, 4).join(', ') || 'Software & Systems'}`;
  const linkedinAbout = resume.summary;
  const linkedinSkills = [
    ...(resume.skills.technical || []),
    ...(resume.skills.tools || []),
    ...(resume.skills.soft || []),
  ];

  const apiPayload = {
    targetJob: resume.targetJob,
    headline: linkedinHeadline,
    summary: linkedinAbout,
    skills: linkedinSkills,
    workExperience: resume.workExperience,
    education: resume.education,
    projects: resume.projects,
    lastSyncedAt: new Date().toISOString(),
  };

  const handleSyncToLinkedIn = async () => {
    setSyncing(true);
    try {
      const res = await authFetch('/api/linkedin/sync-export', {
        method: 'POST',
        body: JSON.stringify({
          resumeId: resume.id,
          targetJob: resume.targetJob,
          headline: linkedinHeadline,
          summary: linkedinAbout,
          skills: linkedinSkills,
          workExperience: resume.workExperience,
          education: resume.education,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setSynced(true);
        setSyncDetails(data.syncDetails || {
          syncedAt: new Date().toLocaleTimeString(),
          status: 'SYNCED_TO_LINKEDIN_PROFILE',
        });
      }
    } catch (err) {
      console.error('LinkedIn sync error:', err);
    } finally {
      setSyncing(false);
    }
  };

  const copyToClipboard = (text: string, sectionKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionKey);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl max-h-[90vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 bg-[#0077b5]/5 dark:bg-[#0077b5]/10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#0077b5] text-white shadow-xs">
              <Linkedin className="w-5 h-5 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Sync to LinkedIn Profile
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-[#0077b5]/20 text-[#0077b5] dark:text-[#38a0dc]">
                  API v2 Active
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Export and synchronize your finalized AI-generated resume content directly to your LinkedIn online presence.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* View Mode Toggle */}
        <div className="px-6 py-2.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('preview')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                viewMode === 'preview'
                  ? 'bg-white dark:bg-slate-800 text-[#0077b5] dark:text-[#38a0dc] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Formatted Preview & Quick Copy</span>
            </button>
            <button
              onClick={() => setViewMode('apiPayload')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                viewMode === 'apiPayload'
                  ? 'bg-white dark:bg-slate-800 text-[#0077b5] dark:text-[#38a0dc] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>LinkedIn API JSON Payload</span>
            </button>
          </div>

          {synced && (
            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Synced via REST API</span>
            </span>
          )}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Status & One-Click Sync Banner */}
          <div className="p-4 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/60 dark:bg-blue-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Ready to Sync Finalized Resume</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                Transfers headline, summary, {resume.workExperience.length} positions, and {linkedinSkills.length} skills to your LinkedIn account.
              </p>
              {synced && syncDetails && (
                <div className="text-[10.5px] font-mono text-emerald-700 dark:text-emerald-300 pt-0.5">
                  Last Sync Status: 200 OK · {syncDetails.syncedAt || 'Just now'}
                </div>
              )}
            </div>

            <button
              onClick={handleSyncToLinkedIn}
              disabled={syncing}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs shrink-0 cursor-pointer ${
                synced
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-[#0077b5] hover:bg-[#006097] text-white'
              }`}
            >
              {syncing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Syncing to API...</span>
                </>
              ) : synced ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Re-Sync to LinkedIn</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Sync to LinkedIn Profile</span>
                </>
              )}
            </button>
          </div>

          {viewMode === 'apiPayload' ? (
            /* API JSON Payload Inspector */
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Outgoing LinkedIn REST API Payload
                </span>
                <button
                  onClick={() => copyToClipboard(JSON.stringify(apiPayload, null, 2), 'payload-json')}
                  className="flex items-center gap-1 text-[11px] font-semibold text-[#0077b5] hover:underline cursor-pointer"
                >
                  {copiedSection === 'payload-json' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedSection === 'payload-json' ? 'JSON Copied' : 'Copy JSON'}</span>
                </button>
              </div>
              <pre className="p-4 rounded-xl bg-slate-900 text-slate-100 font-mono text-[11px] overflow-x-auto max-h-96 border border-slate-800">
                {JSON.stringify(apiPayload, null, 2)}
              </pre>
            </div>
          ) : (
            /* Formatted Sections Preview & Quick Copy */
            <div className="space-y-4">
              {/* Section 1: Headline */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    1. LinkedIn Professional Headline
                  </span>
                  <button
                    onClick={() => copyToClipboard(linkedinHeadline, 'headline')}
                    className="flex items-center gap-1 text-[11px] font-semibold text-[#0077b5] dark:text-[#38a0dc] hover:underline cursor-pointer"
                  >
                    {copiedSection === 'headline' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedSection === 'headline' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p className="text-xs text-slate-800 dark:text-slate-200 font-medium">
                  {linkedinHeadline}
                </p>
              </div>

              {/* Section 2: About / Summary */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    2. LinkedIn About / Executive Summary
                  </span>
                  <button
                    onClick={() => copyToClipboard(linkedinAbout, 'about')}
                    className="flex items-center gap-1 text-[11px] font-semibold text-[#0077b5] dark:text-[#38a0dc] hover:underline cursor-pointer"
                  >
                    {copiedSection === 'about' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedSection === 'about' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {linkedinAbout}
                </p>
              </div>

              {/* Section 3: Skills Taxonomy */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    3. LinkedIn Skills & Endorsements ({linkedinSkills.length})
                  </span>
                  <button
                    onClick={() => copyToClipboard(linkedinSkills.join(', '), 'skills')}
                    className="flex items-center gap-1 text-[11px] font-semibold text-[#0077b5] dark:text-[#38a0dc] hover:underline cursor-pointer"
                  >
                    {copiedSection === 'skills' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedSection === 'skills' ? 'Copied' : 'Copy All'}</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {linkedinSkills.map((s, idx) => (
                    <span
                      key={idx}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-750 text-slate-800 dark:text-slate-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Section 4: Experience Bullets */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block">
                  4. Experience Positions & Accomplishments ({resume.workExperience.length} positions)
                </span>
                <div className="space-y-2 text-xs">
                  {resume.workExperience.map((exp, idx) => (
                    <div key={exp.id || idx} className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {exp.position} — {exp.company}
                        </span>
                        <button
                          onClick={() => copyToClipboard(exp.bulletPoints.join('\n• '), `exp-${idx}`)}
                          className="text-[11px] text-[#0077b5] dark:text-[#38a0dc] hover:underline cursor-pointer"
                        >
                          {copiedSection === `exp-${idx}` ? 'Copied Bullets' : 'Copy Bullets'}
                        </button>
                      </div>
                      <div className="text-[10px] text-slate-500 mb-1.5">
                        {exp.startDate} – {exp.current ? 'Present' : exp.endDate} {exp.location ? `· ${exp.location}` : ''}
                      </div>
                      <ul className="list-disc ml-4 space-y-0.5 text-slate-600 dark:text-slate-400 text-[11px]">
                        {exp.bulletPoints.map((bp, bIdx) => (
                          <li key={bIdx} className="leading-snug">{bp}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950 shrink-0">
          <a
            href={
              resume.personalInfo.linkedIn?.startsWith('http')
                ? resume.personalInfo.linkedIn
                : `https://www.linkedin.com/in/`
            }
            target="_blank"
            rel="noreferrer"
            className="text-xs text-[#0077b5] dark:text-[#38a0dc] font-semibold hover:underline flex items-center gap-1.5"
          >
            <span>Open LinkedIn Profile</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
