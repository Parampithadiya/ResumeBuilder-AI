import React from 'react';
import { LogIn, LogOut, Shield, User as UserIcon, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { ThemeToggle } from './ThemeToggle.tsx';
import { Logo } from './Logo.tsx';

interface NavbarProps {
  activeTab: 'home' | 'builder' | 'resumes' | 'profile' | 'admin';
  setActiveTab: (tab: 'home' | 'builder' | 'resumes' | 'profile' | 'admin') => void;
  onOpenNewResume: () => void;
  onOpenAuthModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenNewResume,
  onOpenAuthModal,
}) => {
  const { user, role, signOut } = useAuth();

  return (
    <header className="no-print h-14 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 md:px-6 flex items-center justify-between z-20 shrink-0">
      {/* Zone 1: Wordmark with logo */}
      <div className="flex items-center gap-3">
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            if (role === 'admin') return;
            setActiveTab('home');
          }}
          className="text-base md:text-lg font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5 whitespace-nowrap cursor-pointer"
        >
          <Logo size={28} />
          <span>ResumeCraft AI</span>
          {role === 'admin' && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-800">
              Admin DB Console
            </span>
          )}
        </a>
      </div>

      {/* Zone 2: Navigation Links */}
      <nav className="hidden md:flex items-center gap-6 text-xs md:text-sm font-medium text-slate-600 dark:text-slate-300">
        {/* User requirement: Admin panel should only contain admin DB console it cannot access resume builder, or any main website features. */}
        {role === 'admin' ? (
          <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900 text-xs font-semibold">
            <Shield className="w-3.5 h-3.5" />
            <span>Database Console Mode (Admin Restricted)</span>
          </div>
        ) : (
          <>
            <button
              onClick={() => setActiveTab('home')}
              className={`transition-colors cursor-pointer pb-0.5 ${
                activeTab === 'home'
                  ? 'text-blue-600 dark:text-blue-400 font-semibold border-b-2 border-blue-600'
                  : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Home
            </button>

            <button
              onClick={() => setActiveTab('builder')}
              className={`transition-colors cursor-pointer pb-0.5 ${
                activeTab === 'builder'
                  ? 'text-blue-600 dark:text-blue-400 font-semibold border-b-2 border-blue-600'
                  : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Resume Builder
            </button>

            <button
              onClick={() => setActiveTab('resumes')}
              className={`flex items-center gap-1.5 transition-colors cursor-pointer pb-0.5 ${
                activeTab === 'resumes'
                  ? 'text-blue-600 dark:text-blue-400 font-semibold border-b-2 border-blue-600'
                  : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>My Resumes</span>
            </button>

            <button
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-1.5 transition-colors cursor-pointer pb-0.5 ${
                activeTab === 'profile'
                  ? 'text-blue-600 dark:text-blue-400 font-semibold border-b-2 border-blue-600'
                  : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>Career Profile</span>
            </button>
          </>
        )}
      </nav>

      {/* Zone 3: Actions & Auth */}
      <div className="flex items-center gap-3">
        <ThemeToggle />

        {user ? (
          <div className="flex items-center gap-2">
            {role !== 'admin' && (
              <button
                onClick={onOpenNewResume}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer shadow-xs whitespace-nowrap"
              >
                <span>+ New Resume</span>
              </button>
            )}

            <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Profile'}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-300 dark:ring-slate-700"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 text-xs font-bold flex items-center justify-center">
                  {(user.displayName || user.email || 'U')[0].toUpperCase()}
                </div>
              )}
              <div className="hidden lg:flex flex-col text-left">
                <span className="text-xs font-medium text-slate-800 dark:text-slate-200 max-w-[110px] truncate leading-tight">
                  {user.displayName || user.email?.split('@')[0]}
                </span>
                {role === 'admin' && (
                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 leading-tight">
                    Admin
                  </span>
                )}
              </div>
              <button
                onClick={signOut}
                className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={onOpenAuthModal}
            className="flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap cursor-pointer shadow-xs"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In / Register</span>
          </button>
        )}
      </div>
    </header>
  );
};
