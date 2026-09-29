import React, { useState, useEffect } from 'react';
import {
  X,
  Mail,
  Lock,
  User,
  Linkedin,
  AlertCircle,
  ArrowRight,
  Loader2,
  Sparkles,
  CheckCircle2,
  XCircle,
  Phone,
  Calendar,
  AtSign,
  Eye,
  EyeOff,
  Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { Logo } from './Logo.tsx';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'signin' | 'register';
  onLinkedInImportComplete?: (profileData: any) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultTab = 'signin',
  onLinkedInImportComplete,
}) => {
  const { signInWithGoogle, signInWithEmail, registerWithEmail, signInWithLinkedInMock } = useAuth();

  const [tab, setTab] = useState<'signin' | 'register'>(defaultTab);

  // Common State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Register Fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [contact, setContact] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [username, setUsername] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Real-time Username Check State
  const [usernameStatus, setUsernameStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle');
  const [usernameMsg, setUsernameMsg] = useState('');

  // LinkedIn Import Flow State
  const [showLinkedInFlow, setShowLinkedInFlow] = useState(false);
  const [linkedinInput, setLinkedinInput] = useState('');
  const [isImportingLinkedIn, setIsImportingLinkedIn] = useState(false);
  const [linkedinSuccess, setLinkedinSuccess] = useState(false);

  // Update tab if defaultTab changes when opened
  useEffect(() => {
    if (isOpen) {
      setTab(defaultTab);
      setError(null);
    }
  }, [isOpen, defaultTab]);

  // Debounced Username Uniqueness Check
  useEffect(() => {
    if (tab !== 'register') return;

    const trimmed = username.trim().toLowerCase();
    if (!trimmed) {
      setUsernameStatus('idle');
      setUsernameMsg('');
      return;
    }

    if (trimmed.length < 3) {
      setUsernameStatus('invalid');
      setUsernameMsg('Must be at least 3 characters');
      return;
    }

    if (!/^[a-zA-Z0-9_.-]+$/.test(trimmed)) {
      setUsernameStatus('invalid');
      setUsernameMsg('Only letters, numbers, underscores & hyphens');
      return;
    }

    setUsernameStatus('checking');
    setUsernameMsg('Checking availability...');

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/auth/check-username?username=${encodeURIComponent(trimmed)}`);
        const data = await res.json();
        if (data.available) {
          setUsernameStatus('available');
          setUsernameMsg(`@${trimmed} is available!`);
        } else {
          setUsernameStatus('taken');
          setUsernameMsg(data.error || `@${trimmed} is already taken.`);
        }
      } catch {
        setUsernameStatus('idle');
        setUsernameMsg('');
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [username, tab]);

  if (!isOpen) return null;

  // Validation Helpers
  const isValidEmail = (val: string) => {
    return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(val.trim());
  };

  const isValidContact = (val: string) => {
    const digits = val.replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15;
  };

  const isValidBirthdate = (val: string) => {
    if (!val) return false;
    const picked = new Date(val);
    const now = new Date();
    if (isNaN(picked.getTime())) return false;
    if (picked >= now) return false;
    const minAgeDate = new Date();
    minAgeDate.setFullYear(now.getFullYear() - 13);
    return picked <= minAgeDate;
  };

  // Password Strength Conditions
  const passwordConditions = {
    length: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const passedConditionsCount = Object.values(passwordConditions).filter(Boolean).length;
  const isPasswordStrong = passedConditionsCount === 5;

  const getStrengthMeta = () => {
    if (!password) {
      return { label: 'Enter password', color: 'bg-slate-200 dark:bg-slate-700', width: '5%', text: 'text-slate-400' };
    }
    if (passedConditionsCount <= 2) {
      return { label: 'Weak', color: 'bg-red-500', width: '30%', text: 'text-red-500' };
    }
    if (passedConditionsCount <= 4) {
      return { label: 'Moderate', color: 'bg-amber-500', width: '65%', text: 'text-amber-500' };
    }
    return { label: 'Strong (Secure)', color: 'bg-emerald-500', width: '100%', text: 'text-emerald-500' };
  };

  const strengthMeta = getStrengthMeta();
  const passwordsMatch = confirmPassword.length > 0 && confirmPassword === password;

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithGoogle(false);
      onClose();
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user' || err.message?.includes('popup-closed-by-user')) {
        return;
      }
      setError(err.message || 'Google authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (tab === 'signin') {
        if (!email.trim()) throw new Error('Please enter your email address.');
        if (!password) throw new Error('Please enter your password.');
        await signInWithEmail(email.trim(), password);
        onClose();
      } else if (tab === 'register') {
        // Enforce required fields
        if (!firstName.trim()) throw new Error('First Name is required.');
        if (!lastName.trim()) throw new Error('Last Name is required.');

        // Username conditions
        const cleanUser = username.trim().toLowerCase();
        if (!cleanUser) throw new Error('Username is required.');
        if (cleanUser.length < 3 || cleanUser.length > 20) {
          throw new Error('Username must be between 3 and 20 characters.');
        }
        if (!/^[a-zA-Z0-9_.-]+$/.test(cleanUser)) {
          throw new Error('Username may only contain letters, numbers, underscores, and hyphens.');
        }
        if (usernameStatus === 'taken') {
          throw new Error(`Username @${cleanUser} is already taken. Please choose another username.`);
        }

        // Email conditions
        if (!email.trim() || !isValidEmail(email)) {
          throw new Error('Please provide a valid email address (e.g. name@example.com).');
        }

        // Contact conditions
        if (!contact.trim() || !isValidContact(contact)) {
          throw new Error('Please enter a valid contact phone number with at least 7 digits.');
        }

        // Birthdate conditions
        if (!birthdate) {
          throw new Error('Birthdate is required.');
        }
        if (!isValidBirthdate(birthdate)) {
          throw new Error('Please select a valid birthdate (must be in the past, user must be at least 13 years old).');
        }

        // Password conditions
        if (!isPasswordStrong) {
          throw new Error('Password is not strong enough. Please satisfy all 5 security conditions (min 8 chars, uppercase, lowercase, number, special char).');
        }
        if (password !== confirmPassword) {
          throw new Error('Password and Confirm Password do not match.');
        }

        const fullName = `${firstName.trim()} ${lastName.trim()}`;
        await registerWithEmail(email.trim(), password, fullName, {
          username: cleanUser,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          contact: contact.trim(),
          birthdate,
        });

        // User requirement: transferred to sign in page, not auto logged in, sign in page must NOT hold credentials
        setEmail('');
        setPassword('');
        setConfirmPassword('');
        setFirstName('');
        setLastName('');
        setContact('');
        setBirthdate('');
        setUsername('');
        setUsernameStatus('idle');
        setUsernameMsg('');
        setTab('signin');
        setSuccessMessage('Registration successful! Your account has been created. Please sign in with your email and password.');
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLinkedInImport = async () => {
    if (!linkedinInput.trim()) {
      setError('Please paste your LinkedIn profile summary or profile text.');
      return;
    }

    setIsImportingLinkedIn(true);
    setError(null);

    try {
      const res = await fetch('/api/linkedin/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ linkedinText: linkedinInput }),
      });

      if (!res.ok) {
        throw new Error('Failed to parse LinkedIn profile details.');
      }

      const data = await res.json();
      if (data.profile) {
        setLinkedinSuccess(true);
        if (onLinkedInImportComplete) {
          onLinkedInImportComplete(data.profile);
        }
        await signInWithLinkedInMock(data.profile);
        setTimeout(() => {
          onClose();
        }, 1200);
      }
    } catch (err: any) {
      setError(err.message || 'Error processing LinkedIn import.');
    } finally {
      setIsImportingLinkedIn(false);
    }
  };

  // Max selectable birthdate is today
  const maxDate = new Date().toISOString().split('T')[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 md:p-4 overflow-y-auto">
      <div className="w-full max-w-lg max-h-[92vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden relative animate-in fade-in zoom-in-95 duration-150 my-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer z-10"
          title="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="p-5 pb-3 text-center border-b border-slate-100 dark:border-slate-800/80 shrink-0">
          <div className="flex justify-center mb-2.5">
            <Logo size={40} />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {tab === 'register' ? 'Create Your Career Account' : 'Sign In to ResumeCraft AI'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            {tab === 'register'
              ? 'Complete your profile to build, store resume versions, and export high-res PDFs.'
              : 'Sign in to access your resumes, executive summaries, and Cloud SQL storage.'}
          </p>

          {/* Tab Switcher */}
          <div className="flex items-center justify-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mt-3 text-xs font-semibold max-w-xs mx-auto">
            <button
              type="button"
              onClick={() => {
                setTab('signin');
                setError(null);
                setSuccessMessage(null);
                setPassword('');
                setConfirmPassword('');
                setShowLinkedInFlow(false);
              }}
              className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${
                tab === 'signin'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setError(null);
                setSuccessMessage(null);
                setPassword('');
                setConfirmPassword('');
                setShowLinkedInFlow(false);
              }}
              className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${
                tab === 'register'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Register
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 md:p-6 space-y-4 overflow-y-auto flex-1 text-left">
          {successMessage && (
            <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-start gap-2.5 text-xs text-emerald-800 dark:text-emerald-200 animate-in fade-in duration-200">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="font-semibold text-emerald-900 dark:text-emerald-100">{successMessage}</p>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-300 mt-0.5">Your credentials are never pre-filled for your privacy and security.</p>
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Social Auth Providers (Google & LinkedIn) */}
          {!showLinkedInFlow && tab === 'signin' && (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors shadow-2xs cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <button
                type="button"
                onClick={() => setShowLinkedInFlow(true)}
                className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 bg-[#0077b5] hover:bg-[#006097] text-white rounded-xl text-xs font-semibold transition-colors shadow-2xs cursor-pointer"
              >
                <Linkedin className="w-4 h-4 fill-current" />
                <span>Continue with LinkedIn & Import Profile</span>
              </button>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
                <span className="flex-shrink mx-3 text-[10.5px] uppercase tracking-wider text-slate-400">
                  Or sign in with email & password
                </span>
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
              </div>
            </div>
          )}

          {/* LinkedIn Import Drawer / Flow */}
          {showLinkedInFlow ? (
            <div className="space-y-3.5 bg-blue-50/50 dark:bg-blue-950/30 p-4 rounded-xl border border-blue-200 dark:border-blue-900">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0077b5]">
                  <Linkedin className="w-4 h-4 fill-current" />
                  <span>LinkedIn Profile Integration</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLinkedInFlow(false)}
                  className="text-[11px] text-slate-500 hover:underline cursor-pointer"
                >
                  Back
                </button>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Paste your LinkedIn "About" text, career summary, or public profile details. Our AI will automatically parse your roles, education, and skills directly into your resume profile!
              </p>

              <textarea
                rows={4}
                value={linkedinInput}
                onChange={(e) => setLinkedinInput(e.target.value)}
                placeholder="e.g. John Doe · Senior Full-Stack Engineer at Stripe. Experience: Led frontend team 2021-2024, built React components... Education: Stanford B.S. CS..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />

              {linkedinSuccess ? (
                <div className="flex items-center gap-2 text-xs text-emerald-600 font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Profile imported successfully! Logging you in...</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleLinkedInImport}
                  disabled={isImportingLinkedIn || !linkedinInput.trim()}
                  className="w-full py-2.5 bg-[#0077b5] hover:bg-[#006097] disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                >
                  {isImportingLinkedIn ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Extracting Profile Details...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Import LinkedIn & Proceed</span>
                    </>
                  )}
                </button>
              )}
            </div>
          ) : (
            /* Main Form (Sign In or Detailed Register) */
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* ================= REGISTER VIEW ================= */}
              {tab === 'register' ? (
                <div className="space-y-3.5">
                  {/* First & Last Name */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        First Name <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                        <input
                          type="text"
                          required
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="e.g. Alex"
                          className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Last Name <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                        <input
                          type="text"
                          required
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          placeholder="e.g. Vance"
                          className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Username with Uniqueness Check */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                        Username <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[10px] text-slate-400">Unique identifier for your account</span>
                    </div>
                    <div className="relative">
                      <AtSign className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-zA-Z0-9_.-]/g, ''))}
                        placeholder="e.g. alexvance99"
                        className={`w-full pl-8 pr-8 py-2 text-xs rounded-xl border bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 ${
                          usernameStatus === 'available'
                            ? 'border-emerald-500 focus:ring-emerald-500'
                            : usernameStatus === 'taken' || usernameStatus === 'invalid'
                            ? 'border-red-500 focus:ring-red-500'
                            : 'border-slate-300 dark:border-slate-700 focus:ring-blue-500'
                        }`}
                      />
                      <div className="absolute right-2.5 top-2.5">
                        {usernameStatus === 'checking' && (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
                        )}
                        {usernameStatus === 'available' && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        )}
                        {(usernameStatus === 'taken' || usernameStatus === 'invalid') && (
                          <XCircle className="w-3.5 h-3.5 text-red-500" />
                        )}
                      </div>
                    </div>
                    {usernameMsg && (
                      <div
                        className={`text-[10.5px] mt-1 flex items-center gap-1 ${
                          usernameStatus === 'available'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : usernameStatus === 'checking'
                            ? 'text-slate-400'
                            : 'text-red-600 dark:text-red-400 font-medium'
                        }`}
                      >
                        {usernameMsg}
                      </div>
                    )}
                  </div>

                  {/* Email with Format Validation */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className={`w-full pl-8 pr-8 py-2 text-xs rounded-xl border bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 ${
                          email && !isValidEmail(email)
                            ? 'border-amber-500 focus:ring-amber-500'
                            : email && isValidEmail(email)
                            ? 'border-emerald-500 focus:ring-emerald-500'
                            : 'border-slate-300 dark:border-slate-700 focus:ring-blue-500'
                        }`}
                      />
                      {email && (
                        <div className="absolute right-2.5 top-2.5">
                          {isValidEmail(email) ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                          )}
                        </div>
                      )}
                    </div>
                    {email && !isValidEmail(email) && (
                      <p className="text-[10.5px] text-amber-600 dark:text-amber-400 mt-1">
                        Please enter a valid email address with @ and domain (e.g., alex@domain.com).
                      </p>
                    )}
                  </div>

                  {/* Contact Phone & Birthdate (2 columns) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Contact Number <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                        <input
                          type="tel"
                          required
                          value={contact}
                          onChange={(e) => setContact(e.target.value)}
                          placeholder="+1 (555) 000-0000"
                          className={`w-full pl-8 pr-3 py-2 text-xs rounded-xl border bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 ${
                            contact && !isValidContact(contact)
                              ? 'border-amber-500 focus:ring-amber-500'
                              : 'border-slate-300 dark:border-slate-700 focus:ring-blue-500'
                          }`}
                        />
                      </div>
                      {contact && !isValidContact(contact) && (
                        <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-1">
                          Min 7 digits required
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Birthdate <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Calendar className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                        <input
                          type="date"
                          required
                          max={maxDate}
                          value={birthdate}
                          onChange={(e) => setBirthdate(e.target.value)}
                          className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Password with Strong Security Requirements */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                        Password <span className="text-red-500">*</span>
                      </label>
                      <span className={`text-[10.5px] font-bold ${strengthMeta.text}`}>
                        {strengthMeta.label}
                      </span>
                    </div>

                    <div className="relative">
                      <Lock className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Create a strong password"
                        className="w-full pl-8 pr-9 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        title={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    {/* Password Strength Meter */}
                    <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full mt-1.5 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${strengthMeta.color}`}
                        style={{ width: strengthMeta.width }}
                      />
                    </div>

                    {/* Required Conditions Checklist */}
                    <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl mt-2 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                        Password Security Requirements:
                      </span>
                      <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10.5px]">
                        <div
                          className={`flex items-center gap-1.5 ${
                            passwordConditions.length
                              ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                              : 'text-slate-400'
                          }`}
                        >
                          {passwordConditions.length ? (
                            <Check className="w-3 h-3 shrink-0" />
                          ) : (
                            <span className="w-3 h-3 shrink-0 rounded-full border border-slate-300 dark:border-slate-600" />
                          )}
                          <span>8+ characters</span>
                        </div>

                        <div
                          className={`flex items-center gap-1.5 ${
                            passwordConditions.hasUpper
                              ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                              : 'text-slate-400'
                          }`}
                        >
                          {passwordConditions.hasUpper ? (
                            <Check className="w-3 h-3 shrink-0" />
                          ) : (
                            <span className="w-3 h-3 shrink-0 rounded-full border border-slate-300 dark:border-slate-600" />
                          )}
                          <span>Uppercase (A-Z)</span>
                        </div>

                        <div
                          className={`flex items-center gap-1.5 ${
                            passwordConditions.hasLower
                              ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                              : 'text-slate-400'
                          }`}
                        >
                          {passwordConditions.hasLower ? (
                            <Check className="w-3 h-3 shrink-0" />
                          ) : (
                            <span className="w-3 h-3 shrink-0 rounded-full border border-slate-300 dark:border-slate-600" />
                          )}
                          <span>Lowercase (a-z)</span>
                        </div>

                        <div
                          className={`flex items-center gap-1.5 ${
                            passwordConditions.hasNumber
                              ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                              : 'text-slate-400'
                          }`}
                        >
                          {passwordConditions.hasNumber ? (
                            <Check className="w-3 h-3 shrink-0" />
                          ) : (
                            <span className="w-3 h-3 shrink-0 rounded-full border border-slate-300 dark:border-slate-600" />
                          )}
                          <span>Number (0-9)</span>
                        </div>

                        <div
                          className={`col-span-2 flex items-center gap-1.5 ${
                            passwordConditions.hasSpecial
                              ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                              : 'text-slate-400'
                          }`}
                        >
                          {passwordConditions.hasSpecial ? (
                            <Check className="w-3 h-3 shrink-0" />
                          ) : (
                            <span className="w-3 h-3 shrink-0 rounded-full border border-slate-300 dark:border-slate-600" />
                          )}
                          <span>Special character (!@#$%^&*...)</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Confirm Password <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        className={`w-full pl-8 pr-9 py-2 text-xs rounded-xl border bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 ${
                          confirmPassword && !passwordsMatch
                            ? 'border-red-500 focus:ring-red-500'
                            : confirmPassword && passwordsMatch
                            ? 'border-emerald-500 focus:ring-emerald-500'
                            : 'border-slate-300 dark:border-slate-700 focus:ring-blue-500'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        title={showConfirmPassword ? 'Hide password' : 'Show password'}
                      >
                        {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    {confirmPassword && (
                      <p
                        className={`text-[10.5px] mt-1 flex items-center gap-1 ${
                          passwordsMatch
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400 font-medium'
                        }`}
                      >
                        {passwordsMatch ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>Passwords match</span>
                          </>
                        ) : (
                          <>
                            <X className="w-3 h-3" />
                            <span>Passwords do not match</span>
                          </>
                        )}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                /* ================= SIGN IN VIEW ================= */
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-9 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        title={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 mt-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{tab === 'register' ? 'Creating Account...' : 'Signing In...'}</span>
                  </>
                ) : (
                  <>
                    <span>{tab === 'register' ? 'Create Career Account' : 'Sign In'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
