/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { ResumeEditor } from './components/ResumeBuilder/ResumeEditor.tsx';
import { ResumePreview } from './components/ResumeTemplates/ResumePreview.tsx';
import { ProfileModal } from './components/ProfileModal.tsx';
import { ResumeListModal } from './components/ResumeListModal.tsx';
import { ResumeVersionsModal } from './components/ResumeVersionsModal.tsx';
import { AdminPanel } from './components/AdminPanel.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { LinkedInSyncModal } from './components/LinkedInSyncModal.tsx';
import { HomePage } from './components/HomePage.tsx';
import { ResumeData, UserProfileData } from './types/resume.ts';
import { AppUser } from './context/AuthContext.tsx';
import { Edit3, Eye, AlertCircle } from 'lucide-react';

const createCleanResumeForUser = (
  currentUser: AppUser | null,
  profile?: Partial<UserProfileData> | null,
  templateId: 'modern' | 'minimalist' | 'executive' | 'tech' | 'academic' = 'modern'
): ResumeData => {
  const fullName =
    profile?.fullName ||
    [currentUser?.firstName, currentUser?.lastName].filter(Boolean).join(' ') ||
    currentUser?.displayName ||
    '';
  const email = profile?.email || currentUser?.email || '';
  const phone = profile?.phone || currentUser?.contact || '';
  const location = profile?.location || '';
  const linkedIn = profile?.linkedIn || '';
  const github = profile?.github || '';
  const portfolio = profile?.portfolio || '';

  return {
    title: fullName ? `${fullName} - Resume` : 'Untitled Resume',
    targetJob: '',
    jobDescription: '',
    templateId,
    personalInfo: {
      fullName,
      email,
      phone,
      location,
      linkedIn,
      github,
      portfolio,
    },
    summary: profile?.bioSummary || '',
    skills: {
      technical: profile?.skillsList && profile.skillsList.length > 0 ? profile.skillsList : [],
      tools: [],
      soft: [],
    },
    workExperience: profile?.workHistory && profile.workHistory.length > 0 ? profile.workHistory : [],
    education: profile?.educationHistory && profile.educationHistory.length > 0 ? profile.educationHistory : [],
    projects: [],
    certifications: [],
  };
};

const initialBlankResume: ResumeData = {
  title: 'Untitled Resume',
  targetJob: '',
  jobDescription: '',
  templateId: 'modern',
  personalInfo: {
    fullName: '',
    email: '',
    phone: '',
    location: '',
    linkedIn: '',
    github: '',
    portfolio: '',
  },
  summary: '',
  skills: { technical: [], tools: [], soft: [] },
  workExperience: [],
  education: [],
  projects: [],
  certifications: [],
};

function MainApp() {
  const { user, role, authFetch } = useAuth();
  const [activeTab, setActiveTab] = useState<'home' | 'builder' | 'resumes' | 'profile' | 'admin'>('home');
  const [mobileSplit, setMobileSplit] = useState<'editor' | 'preview'>('editor');
  const [resume, setResume] = useState<ResumeData>(initialBlankResume);
  const [saving, setSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Modals
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isVersionsModalOpen, setIsVersionsModalOpen] = useState(false);
  const [isLinkedInSyncOpen, setIsLinkedInSyncOpen] = useState(false);

  // User requirement: Admin panel should only contain admin DB console it cannot access resume builder, or any main website features.
  useEffect(() => {
    if (role === 'admin') {
      setActiveTab('admin');
    } else if (activeTab === 'admin') {
      setActiveTab('home');
    }
  }, [role]);

  // Load the user's latest resume on sign-in
  useEffect(() => {
    if (!user) {
      setResume(initialBlankResume);
      return;
    }

    const loadLatestResume = async () => {
      try {
        const res = await authFetch('/api/resumes');
        if (res.ok) {
          const data = await res.json();
          if (data.resumes && data.resumes.length > 0) {
            setResume(data.resumes[0]);
            return;
          }
        }

        // User requirement: if not have resume, clean and empty only containing personal details acquired from registration / Google / LinkedIn
        let fetchedProfile: any = null;
        try {
          const profRes = await authFetch('/api/profile');
          if (profRes.ok) {
            const profData = await profRes.json();
            fetchedProfile = profData.profile;
          }
        } catch {
          // ignore
        }

        setResume(createCleanResumeForUser(user, fetchedProfile));
      } catch (err) {
        console.error('Failed to load user resume:', err);
        setResume(createCleanResumeForUser(user, null));
      }
    };

    loadLatestResume();
  }, [user]);

  const applyProfileToResume = (profile: UserProfileData) => {
    setResume((prev) => ({
      ...prev,
      personalInfo: {
        fullName: profile.fullName || prev.personalInfo.fullName,
        email: profile.email || prev.personalInfo.email,
        phone: profile.phone || prev.personalInfo.phone,
        location: profile.location || prev.personalInfo.location,
        linkedIn: profile.linkedIn || prev.personalInfo.linkedIn,
        github: profile.github || prev.personalInfo.github,
        portfolio: profile.portfolio || prev.personalInfo.portfolio,
      },
      summary: profile.bioSummary || prev.summary || '',
      workExperience:
        profile.workHistory && profile.workHistory.length > 0 ? profile.workHistory : prev.workExperience,
      education:
        profile.educationHistory && profile.educationHistory.length > 0 ? profile.educationHistory : prev.education,
    }));
  };

  const handleSaveResume = async () => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }

    setSaving(true);
    setSaveSuccess(false);

    try {
      if (resume.id) {
        // Update existing
        const res = await authFetch(`/api/resumes/${resume.id}`, {
          method: 'PUT',
          body: JSON.stringify(resume),
        });
        if (!res.ok) throw new Error('Failed to update resume in database');
        const data = await res.json();
        setResume(data.resume);
      } else {
        // Create new
        const res = await authFetch('/api/resumes', {
          method: 'POST',
          body: JSON.stringify(resume),
        });
        if (!res.ok) throw new Error('Failed to create resume in database');
        const data = await res.json();
        setResume(data.resume);
      }
      setSaveSuccess(true);
      setSaveError(null);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      console.error('Save error:', err);
      setSaveError(err.message || 'Could not save resume to database. Please try again.');
      setTimeout(() => setSaveError(null), 4000);
    } finally {
      setSaving(false);
    }
  };

  const handleNewResume = (templateId?: string) => {
    const clean = createCleanResumeForUser(
      user,
      null,
      (templateId as any) || resume.templateId || 'modern'
    );
    // Retain user's current contact info
    clean.personalInfo = {
      ...clean.personalInfo,
      fullName: resume.personalInfo.fullName || clean.personalInfo.fullName,
      email: resume.personalInfo.email || clean.personalInfo.email,
      phone: resume.personalInfo.phone || clean.personalInfo.phone,
      location: resume.personalInfo.location || clean.personalInfo.location,
      linkedIn: resume.personalInfo.linkedIn || clean.personalInfo.linkedIn,
      github: resume.personalInfo.github || clean.personalInfo.github,
      portfolio: resume.personalInfo.portfolio || clean.personalInfo.portfolio,
    };
    setResume(clean);
    setActiveTab('builder');
  };

  const handleLinkedInImportComplete = (profileData: any) => {
    if (profileData) {
      setResume((prev) => ({
        ...prev,
        personalInfo: {
          fullName: profileData.fullName || prev.personalInfo.fullName,
          email: prev.personalInfo.email,
          phone: prev.personalInfo.phone,
          location: profileData.location || prev.personalInfo.location,
          linkedIn: prev.personalInfo.linkedIn,
          github: prev.personalInfo.github,
          portfolio: prev.personalInfo.portfolio,
        },
        summary: profileData.bioSummary || profileData.headline || prev.summary,
        workExperience: profileData.workHistory?.length ? profileData.workHistory : prev.workExperience,
        education: profileData.educationHistory?.length ? profileData.educationHistory : prev.education,
        skills: {
          ...prev.skills,
          technical: profileData.skills?.length ? profileData.skills : prev.skills.technical,
        },
      }));
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-white transition-colors duration-150">
      {/* Top Bar Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenNewResume={handleNewResume}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
      />

      {/* Main Content Workspace */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* User requirement: Admin panel should only contain admin DB console it cannot access resume builder, or any main website features. */}
        {role === 'admin' ? (
          <div className="flex-1 overflow-y-auto">
            <AdminPanel />
          </div>
        ) : (
          <>
            {/* Website Home Page */}
            {activeTab === 'home' && (
              <HomePage
                onStartBuilding={(templateId) => {
                  if (templateId) {
                    setResume((prev) => ({ ...prev, templateId: templateId as any }));
                  }
                  setActiveTab('builder');
                }}
                onOpenAuthModal={(defaultTab) => {
                  setIsAuthModalOpen(true);
                }}
              />
            )}

            {/* Resume Builder Tab */}
            {activeTab === 'builder' && (
              <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
                {saveError && (
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 z-50 bg-red-600 text-white text-xs px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{saveError}</span>
                  </div>
                )}
                {/* Mobile View Toggle */}
                <div className="lg:hidden no-print p-2 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex justify-center gap-2">
                  <button
                    onClick={() => setMobileSplit('editor')}
                    className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg ${
                      mobileSplit === 'editor'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800'
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Editor</span>
                  </button>
                  <button
                    onClick={() => setMobileSplit('preview')}
                    className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg ${
                      mobileSplit === 'preview'
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Live Preview & Export</span>
                  </button>
                </div>

                {/* Left Pane: Resume Editor */}
                <div
                  className={`w-full lg:w-[48%] xl:w-[45%] h-full flex flex-col border-r border-slate-200 dark:border-slate-800 ${
                    mobileSplit === 'editor' ? 'flex' : 'hidden lg:flex'
                  }`}
                >
                  <ResumeEditor
                    resume={resume}
                    onChange={setResume}
                    onSave={handleSaveResume}
                    saving={saving}
                    saveSuccess={saveSuccess}
                    onOpenVersions={() => setIsVersionsModalOpen(true)}
                    onOpenLinkedInSync={() => setIsLinkedInSyncOpen(true)}
                  />
                </div>

                {/* Right Pane: Live Resume Preview on Pure White Canvas with PDF Export */}
                <div
                  className={`w-full lg:w-[52%] xl:w-[55%] h-full flex flex-col ${
                    mobileSplit === 'preview' ? 'flex' : 'hidden lg:flex'
                  }`}
                >
                  <ResumePreview
                    data={resume}
                    onUpdateTemplate={(templateId) => setResume({ ...resume, templateId })}
                    onOpenLinkedInExport={() => setIsLinkedInSyncOpen(true)}
                    onRequireAuth={() => setIsAuthModalOpen(true)}
                  />
                </div>
              </div>
            )}

            {activeTab === 'resumes' && (
              <div className="flex-1 overflow-y-auto">
                <ResumeListModal
                  onSelectResume={(selected) => {
                    setResume(selected);
                    setActiveTab('builder');
                  }}
                  onNewResume={handleNewResume}
                  currentResumeId={resume.id}
                />
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="flex-1 overflow-y-auto">
                <ProfileModal
                  onApplyProfileToResume={(prof) => {
                    applyProfileToResume(prof);
                    setActiveTab('builder');
                  }}
                />
              </div>
            )}
          </>
        )}
      </main>

      {/* Auth Modal (Sign In / Register with Demo Accounts) */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLinkedInImportComplete={handleLinkedInImportComplete}
      />

      {/* LinkedIn Profile Export Modal */}
      <LinkedInSyncModal
        isOpen={isLinkedInSyncOpen}
        onClose={() => setIsLinkedInSyncOpen(false)}
        resume={resume}
      />

      {/* Versions Modal */}
      <ResumeVersionsModal
        isOpen={isVersionsModalOpen}
        onClose={() => setIsVersionsModalOpen(false)}
        resume={resume}
        onRestoreVersion={(restored) => {
          setResume(restored);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ThemeProvider>
  );
}
