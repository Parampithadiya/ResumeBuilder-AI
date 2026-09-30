import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, Check, AlertCircle, Sparkles, User, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { UserProfileData, WorkExperienceItem, EducationItem } from '../types/resume.ts';
import { AuthModal } from './AuthModal.tsx';

interface ProfileModalProps {
  onApplyProfileToResume?: (profile: UserProfileData) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ onApplyProfileToResume }) => {
  const { user, authFetch, demoLogin } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [profile, setProfile] = useState<UserProfileData>({
    userId: '',
    fullName: '',
    email: '',
    phone: '',
    location: '',
    linkedIn: '',
    github: '',
    portfolio: '',
    headline: '',
    bioSummary: '',
    educationHistory: [],
    workHistory: [],
    skillsList: [],
  });

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const loadProfile = async () => {
      setLoading(true);
      try {
        const res = await authFetch('/api/profile');
        if (res.ok) {
          const data = await res.json();
          if (data.profile) {
            setProfile(data.profile);
          } else {
            // Seed from Firebase user defaults
            setProfile((prev) => ({
              ...prev,
              userId: user.uid,
              fullName: user.displayName || '',
              email: user.email || '',
            }));
          }
        }
      } catch (err: any) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSaving(true);
    setSaveSuccess(false);
    setErrorMessage(null);

    try {
      const res = await authFetch('/api/profile', {
        method: 'POST',
        body: JSON.stringify(profile),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to save profile');
      }

      const result = await res.json();
      if (result.profile) {
        setProfile(result.profile);
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      console.error('Profile save error:', err);
      setErrorMessage(err.message || 'Error saving profile to database');
    } finally {
      setSaving(false);
    }
  };

  const addWorkItem = () => {
    const newItem: WorkExperienceItem = {
      id: Date.now().toString(),
      company: '',
      position: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      bulletPoints: [''],
    };
    setProfile((prev) => ({
      ...prev,
      workHistory: [newItem, ...prev.workHistory],
    }));
  };

  const removeWorkItem = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      workHistory: prev.workHistory.filter((item) => item.id !== id),
    }));
  };

  const addEduItem = () => {
    const newItem: EducationItem = {
      id: Date.now().toString(),
      institution: '',
      degree: '',
      fieldOfStudy: '',
      location: '',
      startDate: '',
      endDate: '',
    };
    setProfile((prev) => ({
      ...prev,
      educationHistory: [newItem, ...prev.educationHistory],
    }));
  };

  const removeEduItem = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      educationHistory: prev.educationHistory.filter((item) => item.id !== id),
    }));
  };

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs">
        <Sparkles className="w-10 h-10 text-blue-600 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
          Sign In Required to Save Career Profile
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 max-w-md mx-auto">
          Create and securely store your master personal details, education history, and work experience in our database to generate resumes faster.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => setShowAuthModal(true)}
            className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-lg shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In / Register</span>
          </button>
          <button
            onClick={() => demoLogin('candidate')}
            className="w-full sm:w-auto px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-sm rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <User className="w-4 h-4 text-blue-500" />
            <span>Candidate Demo (1-Click)</span>
          </button>
        </div>
        <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto my-12 p-8 text-center text-slate-500">
        Loading your secure profile from database...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto my-6 px-4 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-slate-200 dark:border-slate-800 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Master Career Profile
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Persisted securely in Google Cloud SQL relational database. Auto-populates into new resumes.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {onApplyProfileToResume && (
            <button
              type="button"
              onClick={() => onApplyProfileToResume(profile)}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              Fill Current Resume
            </button>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg transition-colors cursor-pointer shadow-xs"
          >
            {saving ? (
              <span>Saving...</span>
            ) : saveSuccess ? (
              <>
                <Check className="w-4 h-4" />
                <span>Saved!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Profile</span>
              </>
            )}
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="mb-6 p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg flex items-center gap-2 text-xs text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {saveSuccess && (
        <div className="mb-6 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-lg flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300">
          <Check className="w-4 h-4 shrink-0" />
          <span>Profile changes successfully stored in your Cloud SQL relational database.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        {/* Personal Details */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 md:p-6 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
            1. Personal Details & Contact
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                placeholder="e.g. Johnathan Smith"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                placeholder="john.smith@example.com"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                placeholder="+1 (555) 234-5678"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Location (City, State / Country)
              </label>
              <input
                type="text"
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                placeholder="San Francisco, CA"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
        </section>

        {/* Online Profiles */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 md:p-6 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
            2. Professional Links & Profiles
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                LinkedIn Profile URL
              </label>
              <input
                type="text"
                value={profile.linkedIn}
                onChange={(e) => setProfile({ ...profile, linkedIn: e.target.value })}
                placeholder="linkedin.com/in/username"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                GitHub Profile URL
              </label>
              <input
                type="text"
                value={profile.github}
                onChange={(e) => setProfile({ ...profile, github: e.target.value })}
                placeholder="github.com/username"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Portfolio / Website
              </label>
              <input
                type="text"
                value={profile.portfolio}
                onChange={(e) => setProfile({ ...profile, portfolio: e.target.value })}
                placeholder="https://myportfolio.dev"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
        </section>

        {/* Master Career Summary & Headline */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 md:p-6 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
            3. Master Career Summary & Headline
          </h2>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Professional Headline
            </label>
            <input
              type="text"
              value={profile.headline}
              onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
              placeholder="e.g. Senior Full-Stack Engineer | Distributed Systems & Cloud Infrastructure"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              General Career Background & Achievements
            </label>
            <textarea
              rows={4}
              value={profile.bioSummary}
              onChange={(e) => setProfile({ ...profile, bioSummary: e.target.value })}
              placeholder="Over 7 years architecting scalable cloud services. Led migration to microservices, improved API throughput by 40%, and mentored junior engineers."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </section>

        {/* Work Experience History */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 md:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              4. Master Work History
            </h2>
            <button
              type="button"
              onClick={addWorkItem}
              className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Position</span>
            </button>
          </div>

          {profile.workHistory.length === 0 ? (
            <p className="text-xs text-slate-500 italic">No work history saved yet. Click "+ Add Position" to save your career milestones.</p>
          ) : (
            <div className="space-y-4">
              {profile.workHistory.map((w, idx) => (
                <div key={w.id} className="p-4 border border-slate-200 dark:border-slate-800 rounded-lg space-y-3 relative bg-slate-50/50 dark:bg-slate-950/40">
                  <button
                    type="button"
                    onClick={() => removeWorkItem(w.id)}
                    className="absolute top-3 right-3 text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-8">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5">Position / Title</label>
                      <input
                        type="text"
                        value={w.position}
                        onChange={(e) => {
                          const updated = [...profile.workHistory];
                          updated[idx].position = e.target.value;
                          setProfile({ ...profile, workHistory: updated });
                        }}
                        placeholder="e.g. Lead Software Engineer"
                        className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5">Company</label>
                      <input
                        type="text"
                        value={w.company}
                        onChange={(e) => {
                          const updated = [...profile.workHistory];
                          updated[idx].company = e.target.value;
                          setProfile({ ...profile, workHistory: updated });
                        }}
                        placeholder="e.g. Acme Corp"
                        className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5">Start Date</label>
                      <input
                        type="text"
                        value={w.startDate}
                        onChange={(e) => {
                          const updated = [...profile.workHistory];
                          updated[idx].startDate = e.target.value;
                          setProfile({ ...profile, workHistory: updated });
                        }}
                        placeholder="e.g. Jan 2021"
                        className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5">End Date</label>
                      <input
                        type="text"
                        disabled={w.current}
                        value={w.current ? 'Present' : w.endDate}
                        onChange={(e) => {
                          const updated = [...profile.workHistory];
                          updated[idx].endDate = e.target.value;
                          setProfile({ ...profile, workHistory: updated });
                        }}
                        placeholder="e.g. Dec 2023"
                        className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white disabled:opacity-50"
                      />
                    </div>
                    <div className="flex items-center pt-5">
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={w.current}
                          onChange={(e) => {
                            const updated = [...profile.workHistory];
                            updated[idx].current = e.target.checked;
                            if (e.target.checked) updated[idx].endDate = 'Present';
                            setProfile({ ...profile, workHistory: updated });
                          }}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span>Currently working here</span>
                      </label>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Education History */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 md:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              5. Master Education Records
            </h2>
            <button
              type="button"
              onClick={addEduItem}
              className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Education</span>
            </button>
          </div>

          {profile.educationHistory.length === 0 ? (
            <p className="text-xs text-slate-500 italic">No degrees or certifications entered yet.</p>
          ) : (
            <div className="space-y-4">
              {profile.educationHistory.map((edu, idx) => (
                <div key={edu.id} className="p-4 border border-slate-200 dark:border-slate-800 rounded-lg space-y-3 relative bg-slate-50/50 dark:bg-slate-950/40">
                  <button
                    type="button"
                    onClick={() => removeEduItem(edu.id)}
                    className="absolute top-3 right-3 text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-8">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5">Institution / University</label>
                      <input
                        type="text"
                        value={edu.institution}
                        onChange={(e) => {
                          const updated = [...profile.educationHistory];
                          updated[idx].institution = e.target.value;
                          setProfile({ ...profile, educationHistory: updated });
                        }}
                        placeholder="e.g. University of California, Berkeley"
                        className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-0.5">Degree & Major</label>
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) => {
                          const updated = [...profile.educationHistory];
                          updated[idx].degree = e.target.value;
                          setProfile({ ...profile, educationHistory: updated });
                        }}
                        placeholder="e.g. Bachelor of Science in Computer Science"
                        className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </form>
    </div>
  );
};
