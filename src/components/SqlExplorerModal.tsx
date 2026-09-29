import React, { useState, useEffect } from 'react';
import { Database, Download, Copy, Check, Table, ShieldCheck, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

export const SqlExplorerModal: React.FC = () => {
  const { user, authFetch } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [sqlDump, setSqlDump] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'schema' | 'sqldump'>('schema');

  const fetchStatsAndDump = async () => {
    setLoading(true);
    try {
      if (user) {
        const statsRes = await authFetch('/api/db/stats');
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }

        const dumpRes = await authFetch('/api/db/export-mysql');
        if (dumpRes.ok) {
          const dumpText = await dumpRes.text();
          setSqlDump(dumpText);
        }
      }
    } catch (err) {
      console.error('Error fetching DB details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatsAndDump();
  }, [user]);

  const handleCopy = () => {
    navigator.clipboard.writeText(sqlDump);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadSql = () => {
    const blob = new Blob([sqlDump], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resumecraft_mysql_${Date.now()}.sql`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto my-6 px-4 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-slate-200 dark:border-slate-800 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Relational Database & MySQL Engine
            </h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Enterprise Cloud SQL Relational Database with MySQL 8.0 schema compatibility and full DDL exports.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchStatsAndDump}
            className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg border border-slate-200 dark:border-slate-800 transition-colors cursor-pointer"
            title="Refresh database state"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={handleCopy}
            disabled={!sqlDump}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied SQL!' : 'Copy SQL'}</span>
          </button>
          <button
            onClick={handleDownloadSql}
            disabled={!sqlDump}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .sql Dump</span>
          </button>
        </div>
      </div>

      {/* Database Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Relational Engine</span>
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
            Google Cloud SQL
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Connected via secure Unix Auth Proxy
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Tables Configured</span>
            <Table className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white">
            3 Tables (Foreign Keys & Indexes)
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
            users · user_profiles · resumes
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Compatibility</span>
            <Database className="w-4 h-4 text-teal-500" />
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white">
            MySQL 8.0 & PostgreSQL
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Full InnoDB DDL & JSON syntax
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-4 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('schema')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeTab === 'schema'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          Relational Schema Diagram
        </button>
        <button
          onClick={() => setActiveTab('sqldump')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeTab === 'sqldump'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          MySQL SQL Script & Data Dump
        </button>
      </div>

      {activeTab === 'schema' ? (
        <div className="space-y-4">
          {/* Table: users */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="bg-slate-50 dark:bg-slate-800/60 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                TABLE users
              </span>
              <span className="text-[11px] text-slate-500">Authentication & Identity Mapping</span>
            </div>
            <div className="p-4 text-xs font-mono space-y-1.5 text-slate-700 dark:text-slate-300">
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/40 pb-1">
                <span className="font-semibold text-blue-600 dark:text-blue-400">id</span>
                <span className="text-slate-500">SERIAL / INT AUTO_INCREMENT PRIMARY KEY</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/40 pb-1">
                <span className="font-semibold text-amber-600 dark:text-amber-400">uid</span>
                <span className="text-slate-500">VARCHAR(128) NOT NULL UNIQUE (Firebase UID)</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/40 pb-1">
                <span>email</span>
                <span className="text-slate-500">VARCHAR(255) NOT NULL</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/40 pb-1">
                <span>display_name</span>
                <span className="text-slate-500">VARCHAR(255) NULL</span>
              </div>
              <div className="flex justify-between">
                <span>created_at / updated_at</span>
                <span className="text-slate-500">TIMESTAMP DEFAULT CURRENT_TIMESTAMP</span>
              </div>
            </div>
          </div>

          {/* Table: user_profiles */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="bg-slate-50 dark:bg-slate-800/60 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                TABLE user_profiles
              </span>
              <span className="text-[11px] text-slate-500">Master Career Profile Records</span>
            </div>
            <div className="p-4 text-xs font-mono space-y-1.5 text-slate-700 dark:text-slate-300">
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/40 pb-1">
                <span className="font-semibold text-blue-600 dark:text-blue-400">id</span>
                <span className="text-slate-500">SERIAL PRIMARY KEY</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/40 pb-1">
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">user_id</span>
                <span className="text-slate-500">VARCHAR(128) NOT NULL UNIQUE REFERENCES users(uid)</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/40 pb-1">
                <span>full_name, email, phone, location</span>
                <span className="text-slate-500">VARCHAR(255) Contact Details</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/40 pb-1">
                <span>linkedin, github, portfolio</span>
                <span className="text-slate-500">VARCHAR(255) Online Profiles</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/40 pb-1">
                <span>headline, bio_summary</span>
                <span className="text-slate-500">TEXT Professional Background</span>
              </div>
              <div className="flex justify-between">
                <span>education_history, work_history, skills_list</span>
                <span className="text-slate-500">JSON Relational Embeddings</span>
              </div>
            </div>
          </div>

          {/* Table: resumes */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="bg-slate-50 dark:bg-slate-800/60 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                TABLE resumes
              </span>
              <span className="text-[11px] text-slate-500">Tailored Resume Documents</span>
            </div>
            <div className="p-4 text-xs font-mono space-y-1.5 text-slate-700 dark:text-slate-300">
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/40 pb-1">
                <span className="font-semibold text-blue-600 dark:text-blue-400">id</span>
                <span className="text-slate-500">SERIAL PRIMARY KEY</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/40 pb-1">
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">user_id</span>
                <span className="text-slate-500">VARCHAR(128) NOT NULL REFERENCES users(uid)</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/40 pb-1">
                <span>title, target_job, template_id</span>
                <span className="text-slate-500">VARCHAR(255) Configuration</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 dark:border-slate-800/40 pb-1">
                <span>job_description, summary</span>
                <span className="text-slate-500">TEXT Job Specs & AI Summary</span>
              </div>
              <div className="flex justify-between">
                <span>personal_info, skills, work_experience, education, projects</span>
                <span className="text-slate-500">JSON Structural Data</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-950 text-slate-200 rounded-xl p-4 font-mono text-xs overflow-x-auto border border-slate-800 max-h-[500px]">
          <pre>{sqlDump || '-- Loading MySQL SQL script...'}</pre>
        </div>
      )}
    </div>
  );
};
