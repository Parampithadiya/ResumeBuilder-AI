import React, { useState, useEffect } from 'react';
import { X, History, Plus, RotateCcw, GitCompare, Calendar, Trash2, Check, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { ResumeData, ResumeVersionItem } from '../types/resume.ts';

interface ResumeVersionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  resume: ResumeData;
  onRestoreVersion: (restored: ResumeData) => void;
}

export const ResumeVersionsModal: React.FC<ResumeVersionsModalProps> = ({
  isOpen,
  onClose,
  resume,
  onRestoreVersion,
}) => {
  const { authFetch } = useAuth();
  const [versions, setVersions] = useState<ResumeVersionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [newVersionName, setNewVersionName] = useState('');
  const [changelog, setChangelog] = useState('');
  const [isSavingVersion, setIsSavingVersion] = useState(false);
  const [comparingVersion, setComparingVersion] = useState<ResumeVersionItem | null>(null);
  const [restoringId, setRestoringId] = useState<number | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchVersions = async () => {
    if (!resume.id) return;
    setLoading(true);
    try {
      const res = await authFetch(`/api/resumes/${resume.id}/versions`);
      if (res.ok) {
        const data = await res.json();
        setVersions(data.versions || []);
      }
    } catch (err) {
      console.error('Failed to load versions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && resume.id) {
      fetchVersions();
      setNewVersionName(`${resume.targetJob || 'Job'} Variant`);
    }
  }, [isOpen, resume.id]);

  if (!isOpen) return null;

  const handleCreateVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resume.id || !newVersionName.trim()) return;

    setIsSavingVersion(true);
    try {
      const res = await authFetch(`/api/resumes/${resume.id}/versions`, {
        method: 'POST',
        body: JSON.stringify({
          versionName: newVersionName.trim(),
          snapshot: resume,
          changelog: changelog.trim() || undefined,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setVersions([data.version, ...versions]);
        setNewVersionName('');
        setChangelog('');
        setSuccessMsg(`Saved version: ${data.version.versionName}`);
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    } catch (err) {
      console.error('Create version error:', err);
    } finally {
      setIsSavingVersion(false);
    }
  };

  const handleRestore = async (versionId: number) => {
    if (!resume.id) return;
    if (!confirm('Restore this version to your active workspace?')) return;

    setRestoringId(versionId);
    try {
      const res = await authFetch(`/api/resumes/${resume.id}/restore/${versionId}`, {
        method: 'POST',
      });

      if (res.ok) {
        const data = await res.json();
        onRestoreVersion(data.resume);
        setSuccessMsg('Version restored to active editor!');
        setTimeout(() => {
          onClose();
        }, 1000);
      }
    } catch (err) {
      console.error('Restore error:', err);
    } finally {
      setRestoringId(null);
    }
  };

  const handleDelete = async (versionId: number) => {
    if (!resume.id) return;
    if (!confirm('Are you sure you want to delete this version?')) return;

    try {
      const res = await authFetch(`/api/resumes/${resume.id}/versions/${versionId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setVersions(versions.filter((v) => v.id !== versionId));
        if (comparingVersion?.id === versionId) {
          setComparingVersion(null);
        }
      }
    } catch (err) {
      console.error('Delete version error:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-4xl max-h-[90vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Resume Version History & Comparison
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Track, compare, and restore snapshots for "{resume.title}"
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

        {/* Success Alert */}
        {successMsg && (
          <div className="mx-6 mt-4 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-lg flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 shrink-0">
            <Check className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Create Version Snapshot Form */}
          <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-2 flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5 text-blue-600" />
              <span>Save Current State as New Named Version</span>
            </h3>

            <form onSubmit={handleCreateVersion} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-5">
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Version Name (e.g. Tailored for Stripe Lead Role)
                </label>
                <input
                  type="text"
                  required
                  value={newVersionName}
                  onChange={(e) => setNewVersionName(e.target.value)}
                  placeholder="e.g. v2 - Tailored for Fintech"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div className="md:col-span-5">
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Notes / Changelog (Optional)
                </label>
                <input
                  type="text"
                  value={changelog}
                  onChange={(e) => setChangelog(e.target.value)}
                  placeholder="e.g. Added distributed systems metrics and AWS certs"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={isSavingVersion || !newVersionName.trim()}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                >
                  {isSavingVersion ? 'Saving...' : 'Save Snapshot'}
                </button>
              </div>
            </form>
          </div>

          {/* Side-by-Side Comparison View (if user clicked Compare) */}
          {comparingVersion && (
            <div className="p-4 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-xl space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-blue-200 dark:border-blue-900">
                <div className="flex items-center gap-2">
                  <GitCompare className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    Comparing Version #{comparingVersion.versionNumber}: "{comparingVersion.versionName}" vs Current Active Resume
                  </span>
                </div>
                <button
                  onClick={() => setComparingVersion(null)}
                  className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  Close Compare
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* Snapshot version column */}
                <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="font-bold text-slate-900 dark:text-white text-xs border-b border-slate-100 dark:border-slate-800 pb-1 flex justify-between">
                    <span>Snapshot: {comparingVersion.versionName}</span>
                    <span className="text-[11px] text-slate-500">
                      {new Date(comparingVersion.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-600 dark:text-slate-400">Target Role: </span>
                    <span>{comparingVersion.snapshot.targetJob}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-600 dark:text-slate-400">Template Layout: </span>
                    <span className="capitalize">{comparingVersion.snapshot.templateId}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-600 dark:text-slate-400 block mb-0.5">Summary: </span>
                    <p className="text-slate-700 dark:text-slate-300 text-[11px] leading-relaxed line-clamp-3">
                      {comparingVersion.snapshot.summary}
                    </p>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-600 dark:text-slate-400">Experience Roles: </span>
                    <span>{comparingVersion.snapshot.workExperience?.length || 0} positions</span>
                  </div>
                  <button
                    onClick={() => handleRestore(comparingVersion.id)}
                    className="w-full mt-2 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold cursor-pointer"
                  >
                    Restore This Version
                  </button>
                </div>

                {/* Active version column */}
                <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="font-bold text-slate-900 dark:text-white text-xs border-b border-slate-100 dark:border-slate-800 pb-1">
                    Current Active Resume (Live Editor)
                  </div>
                  <div>
                    <span className="font-semibold text-slate-600 dark:text-slate-400">Target Role: </span>
                    <span>{resume.targetJob}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-600 dark:text-slate-400">Template Layout: </span>
                    <span className="capitalize">{resume.templateId}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-600 dark:text-slate-400 block mb-0.5">Summary: </span>
                    <p className="text-slate-700 dark:text-slate-300 text-[11px] leading-relaxed line-clamp-3">
                      {resume.summary}
                    </p>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-600 dark:text-slate-400">Experience Roles: </span>
                    <span>{resume.workExperience?.length || 0} positions</span>
                  </div>
                  <div className="mt-2 text-center text-[11px] text-emerald-600 font-semibold py-1.5">
                    ✓ Currently Loaded in Editor
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* List of Previous Versions */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Saved Snapshots ({versions.length})
            </h3>

            {loading ? (
              <div className="p-8 text-center text-xs text-slate-500">Loading version history...</div>
            ) : versions.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                No versions recorded yet. Use the form above to capture your first snapshot!
              </div>
            ) : (
              <div className="space-y-2">
                {versions.map((ver) => (
                  <div
                    key={ver.id}
                    className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          v{ver.versionNumber} — {ver.versionName}
                        </span>
                        <span className="text-[11px] text-slate-500 tabular-nums">
                          ({new Date(ver.createdAt).toLocaleString()})
                        </span>
                      </div>
                      {ver.changelog && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                          {ver.changelog}
                        </p>
                      )}
                      <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-2">
                        <span>Role: {ver.snapshot.targetJob}</span>
                        <span>·</span>
                        <span className="capitalize">{ver.snapshot.templateId} Template</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setComparingVersion(ver)}
                        className="px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <GitCompare className="w-3.5 h-3.5" />
                        <span>Compare</span>
                      </button>

                      <button
                        onClick={() => handleRestore(ver.id)}
                        disabled={restoringId === ver.id}
                        className="px-3 py-1 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{restoringId === ver.id ? 'Restoring...' : 'Restore'}</span>
                      </button>

                      <button
                        onClick={() => handleDelete(ver.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                        title="Delete snapshot"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
