import React, { useState, useEffect } from 'react';
import { FileText, Plus, Trash2, Calendar, Briefcase, ExternalLink, Sparkles, User, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { ResumeData } from '../types/resume.ts';
import { AuthModal } from './AuthModal.tsx';

interface ResumeListModalProps {
  onSelectResume: (resume: ResumeData) => void;
  onNewResume: () => void;
  currentResumeId?: number;
}

export const ResumeListModal: React.FC<ResumeListModalProps> = ({
  onSelectResume,
  onNewResume,
  currentResumeId,
}) => {
  const { user, authFetch, demoLogin } = useAuth();
  const [resumes, setResumes] = useState<ResumeData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);

  const fetchResumes = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await authFetch('/api/resumes');
      if (res.ok) {
        const data = await res.json();
        setResumes(data.resumes || []);
      }
    } catch (err) {
      console.error('Failed to load resumes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, [user]);

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this resume?')) return;

    setDeletingId(id);
    try {
      const res = await authFetch(`/api/resumes/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setResumes((prev) => prev.filter((r) => r.id !== id));
      }
    } catch (err) {
      console.error('Error deleting resume:', err);
    } finally {
      setDeletingId(null);
    }
  };

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs">
        <FileText className="w-10 h-10 text-blue-600 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
          Sign In to Access Your Saved Resumes
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 max-w-md mx-auto">
          Your tailored resumes are securely saved in our relational database under your verified user account.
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

  return (
    <div className="max-w-5xl mx-auto my-6 px-4 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-slate-200 dark:border-slate-800 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            My Tailored Resumes
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            All resume versions stored in your Cloud SQL database, customized per role.
          </p>
        </div>

        <button
          onClick={onNewResume}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Resume</span>
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-500 text-sm">
          Loading resumes from relational database...
        </div>
      ) : resumes.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
          <Sparkles className="w-8 h-8 text-blue-600 mx-auto mb-2" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
            No Resumes Saved Yet
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
            Generate your first tailored resume using our AI engine and save it securely to your profile.
          </p>
          <button
            onClick={onNewResume}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer"
          >
            Start Building
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resumes.map((resume) => {
            const isCurrent = currentResumeId === resume.id;
            return (
              <div
                key={resume.id}
                onClick={() => onSelectResume(resume)}
                className={`p-5 rounded-xl border transition-all cursor-pointer bg-white dark:bg-slate-900 hover:border-blue-500 dark:hover:border-blue-500 relative flex flex-col justify-between ${
                  isCurrent
                    ? 'border-blue-600 ring-2 ring-blue-500/20 shadow-md'
                    : 'border-slate-200 dark:border-slate-800 shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">
                      {resume.title}
                    </h3>
                    <button
                      onClick={(e) => handleDelete(resume.id!, e)}
                      disabled={deletingId === resume.id}
                      className="text-slate-400 hover:text-red-600 p-1 -mr-1 transition-colors cursor-pointer"
                      title="Delete resume"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 font-medium mb-2">
                    <Briefcase className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{resume.targetJob}</span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 mb-4 leading-relaxed">
                    {resume.summary || 'No summary entered yet.'}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>
                      {resume.updatedAt
                        ? new Date(resume.updatedAt).toLocaleDateString()
                        : 'Recently'}
                    </span>
                  </span>
                  <span className="font-medium text-slate-700 dark:text-slate-300 capitalize">
                    {resume.templateId} Template
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
