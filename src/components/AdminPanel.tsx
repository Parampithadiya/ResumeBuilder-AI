import React, { useState, useEffect } from 'react';
import {
  Database,
  Users,
  FileText,
  Terminal,
  Download,
  Copy,
  Check,
  RefreshCw,
  ShieldAlert,
  Play,
  Layers,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

export const AdminPanel: React.FC = () => {
  const { authFetch } = useAuth();
  const [activeTab, setActiveTab] = useState<'db' | 'users' | 'resumes' | 'sql' | 'export'>('db');
  const [stats, setStats] = useState<any>(null);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [resumesList, setResumesList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // SQL Query execution
  const [sqlQuery, setSqlQuery] = useState<string>('SELECT * FROM users LIMIT 10;');
  const [queryResults, setQueryResults] = useState<any>(null);
  const [isExecutingSql, setIsExecutingSql] = useState(false);
  const [queryError, setQueryError] = useState<string | null>(null);

  // MySQL Dump
  const [sqlDump, setSqlDump] = useState<string>('');
  const [copiedDump, setCopiedDump] = useState(false);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, resumesRes] = await Promise.all([
        authFetch('/api/admin/stats'),
        authFetch('/api/admin/users'),
        authFetch('/api/admin/resumes'),
      ]);

      if (statsRes.ok) setStats(await statsRes.json());
      if (usersRes.ok) {
        const u = await usersRes.json();
        setUsersList(u.users || []);
      }
      if (resumesRes.ok) {
        const r = await resumesRes.json();
        setResumesList(r.resumes || []);
      }
    } catch (err) {
      console.error('Admin fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSqlDump = async () => {
    try {
      const res = await authFetch('/api/admin/export-mysql');
      if (res.ok) {
        const text = await res.text();
        setSqlDump(text);
      }
    } catch (err) {
      console.error('Failed to load SQL dump:', err);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  useEffect(() => {
    if (activeTab === 'export' && !sqlDump) {
      fetchSqlDump();
    }
  }, [activeTab]);

  const handleExecuteSql = async () => {
    if (!sqlQuery.trim()) return;
    setIsExecutingSql(true);
    setQueryError(null);
    setQueryResults(null);

    try {
      const res = await authFetch('/api/admin/execute-sql', {
        method: 'POST',
        body: JSON.stringify({ query: sqlQuery.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'SQL execution failed');
      }
      setQueryResults(data.results);
    } catch (err: any) {
      setQueryError(err.message || 'SQL execution failed');
    } finally {
      setIsExecutingSql(false);
    }
  };

  const handleCopyDump = () => {
    navigator.clipboard.writeText(sqlDump);
    setCopiedDump(true);
    setTimeout(() => setCopiedDump(false), 2500);
  };

  const handleDownloadDump = () => {
    const blob = new Blob([sqlDump], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cloudsql_mysql_dump_${Date.now()}.sql`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto my-6 px-4 pb-16">
      {/* Admin Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-slate-200 dark:border-slate-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-200 border border-amber-300 dark:border-amber-800">
              RESTRICTED ACCESS
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Administrator Database & System Control
            </h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Connected to Google Cloud SQL. Manage relational tables, inspect user accounts, run administrative queries, and export MySQL dumps.
          </p>
        </div>

        <button
          onClick={fetchAdminData}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Registered Users</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">
            {stats?.totalUsers ?? usersList.length}
          </div>
          <div className="text-[11px] text-slate-400">Authenticated via Firebase</div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Platform Resumes</span>
            <FileText className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">
            {stats?.totalResumes ?? resumesList.length}
          </div>
          <div className="text-[11px] text-slate-400">Persisted in relational storage</div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Database Engine</span>
            <Database className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
            Cloud SQL (PostgreSQL)
          </div>
          <div className="text-[11px] text-slate-400">MySQL 8.0 DDL Compatible</div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Active Tables</span>
            <Layers className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white">
            4 Relational Tables
          </div>
          <div className="text-[11px] text-slate-400">Users, Profiles, Resumes, Versions</div>
        </div>
      </div>

      {/* Admin Nav Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-200/70 dark:bg-slate-800/80 rounded-xl mb-6 text-xs font-semibold overflow-x-auto">
        <button
          onClick={() => setActiveTab('db')}
          className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'db'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          Database Architecture
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'users'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          User Accounts ({usersList.length})
        </button>
        <button
          onClick={() => setActiveTab('resumes')}
          className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'resumes'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          All Resumes ({resumesList.length})
        </button>
        <button
          onClick={() => setActiveTab('sql')}
          className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
            activeTab === 'sql'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>Interactive SQL Query Runner</span>
        </button>
        <button
          onClick={() => setActiveTab('export')}
          className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
            activeTab === 'export'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          <Download className="w-3.5 h-3.5" />
          <span>MySQL DDL & Dump</span>
        </button>
      </div>

      {/* Tab 1: Database Architecture */}
      {activeTab === 'db' && (
        <div className="space-y-4">
          <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Cloud SQL Relational Database Specification
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="font-bold text-slate-900 dark:text-white font-sans">Instance Information</div>
                <div className="text-slate-600 dark:text-slate-400">Database Name: {stats?.database || 'default'}</div>
                <div className="text-slate-600 dark:text-slate-400">Connection Mode: Unix Socket Proxy</div>
                <div className="text-slate-600 dark:text-slate-400">ORM Layer: Drizzle ORM + Connection Pooling</div>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="font-bold text-slate-900 dark:text-white font-sans">Schema Integrity</div>
                <div className="text-slate-600 dark:text-slate-400">Foreign Keys: ON DELETE CASCADE</div>
                <div className="text-slate-600 dark:text-slate-400">Auth Mapping: users.uid ➔ user_profiles, resumes</div>
                <div className="text-slate-600 dark:text-slate-400">Versioning: resume_versions ➔ resumes.id</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Users Management */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-2xs">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Registered Accounts ({usersList.length})
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3">User Email</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Resumes</th>
                  <th className="p-3">Joined Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {usersList.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="p-3 font-medium text-slate-900 dark:text-white">{u.email}</td>
                    <td className="p-3">{u.displayName || '—'}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          u.role === 'admin'
                            ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3 font-mono tabular-nums">{u.resumeCount}</td>
                    <td className="p-3 text-slate-500 tabular-nums">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Resumes Management */}
      {activeTab === 'resumes' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-2xs">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              All Resumes in Relational Database ({resumesList.length})
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3">Title</th>
                  <th className="p-3">Target Role</th>
                  <th className="p-3">Layout</th>
                  <th className="p-3">User UID</th>
                  <th className="p-3">Last Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {resumesList.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="p-3 font-medium text-slate-900 dark:text-white">{r.title}</td>
                    <td className="p-3">{r.targetJob}</td>
                    <td className="p-3 capitalize">{r.templateId}</td>
                    <td className="p-3 font-mono text-[11px] text-slate-500 max-w-[120px] truncate">{r.userId}</td>
                    <td className="p-3 text-slate-500 tabular-nums">
                      {r.updatedAt ? new Date(r.updatedAt).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Interactive SQL Query Runner */}
      {activeTab === 'sql' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-1">
              Cloud SQL Query Console
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Run raw SQL queries directly on the live database.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex gap-2">
              {['SELECT * FROM users LIMIT 10;', 'SELECT id, title, target_job FROM resumes;', 'SELECT * FROM resume_versions ORDER BY id DESC LIMIT 5;'].map(
                (q, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSqlQuery(q)}
                    className="text-[11px] font-mono px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    Preset {idx + 1}
                  </button>
                )
              )}
            </div>

            <textarea
              rows={4}
              value={sqlQuery}
              onChange={(e) => setSqlQuery(e.target.value)}
              placeholder="e.g. SELECT * FROM users;"
              className="w-full font-mono text-xs p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-950 text-emerald-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleExecuteSql}
                disabled={isExecutingSql}
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isExecutingSql ? 'Executing...' : 'Run Query'}</span>
              </button>
            </div>
          </div>

          {queryError && (
            <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg text-xs text-red-700 dark:text-red-300 font-mono">
              Error: {queryError}
            </div>
          )}

          {queryResults && (
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Results ({Array.isArray(queryResults) ? queryResults.length : 1} records):
              </span>
              <div className="bg-slate-950 text-slate-200 p-3 rounded-lg font-mono text-xs overflow-x-auto max-h-[350px]">
                <pre>{JSON.stringify(queryResults, null, 2)}</pre>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 5: MySQL Dump & DDL */}
      {activeTab === 'export' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                MySQL 8.0 DDL & Database Export Script
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Generated from live relational tables, fully compatible with standard MySQL/MariaDB deployments.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyDump}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                {copiedDump ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedDump ? 'Copied!' : 'Copy Script'}</span>
              </button>
              <button
                onClick={handleDownloadDump}
                className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .sql</span>
              </button>
            </div>
          </div>

          <div className="bg-slate-950 text-slate-200 p-4 rounded-xl font-mono text-xs overflow-x-auto max-h-[450px]">
            <pre>{sqlDump || '-- Generating MySQL dump...'}</pre>
          </div>
        </div>
      )}
    </div>
  );
};
