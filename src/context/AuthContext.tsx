import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  signInWithPopup,
  signOut as fbSignOut,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase.ts';

export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL?: string | null;
  username?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  contact?: string | null;
  birthdate?: string | null;
}

interface RegistrationDetails {
  username: string;
  firstName: string;
  lastName: string;
  contact: string;
  birthdate: string;
}

interface AuthContextType {
  user: AppUser | null;
  role: 'user' | 'admin';
  idToken: string | null;
  loading: boolean;
  signInWithGoogle: (asAdmin?: boolean) => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (
    email: string,
    pass: string,
    displayName: string,
    profileDetails?: RegistrationDetails
  ) => Promise<void>;
  signInWithLinkedInMock: (linkedinData: any) => Promise<void>;
  demoLogin: (accountType: 'admin' | 'candidate', email?: string, password?: string) => Promise<void>;
  signOut: () => Promise<void>;
  authFetch: (url: string, options?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [role, setRole] = useState<'user' | 'admin'>('user');
  const [idToken, setIdToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Sync role and record with server
  const syncUserWithBackend = async (
    currentUser: User,
    asAdmin: boolean = false,
    extraMetadata?: RegistrationDetails
  ) => {
    try {
      const token = await currentUser.getIdToken();
      setIdToken(token);

      const res = await fetch('/api/auth/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          asAdmin,
          ...extraMetadata,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setRole(data.user?.role === 'admin' ? 'admin' : 'user');
        if (data.user) {
          setUser((prev) => ({
            uid: currentUser.uid,
            email: currentUser.email,
            displayName: data.user.displayName || currentUser.displayName,
            photoURL: currentUser.photoURL,
            username: data.user.username,
            firstName: data.user.firstName,
            lastName: data.user.lastName,
            contact: data.user.contact,
            birthdate: data.user.birthdate,
          }));
        }
      }
    } catch (err) {
      console.error('Failed to sync user with backend:', err);
    }
  };

  useEffect(() => {
    // Check if demo user session is active
    const savedDemoUser = localStorage.getItem('resumecraft_demo_user');
    const savedDemoToken = localStorage.getItem('resumecraft_demo_token');

    if (savedDemoUser && savedDemoToken) {
      try {
        const parsed = JSON.parse(savedDemoUser);
        setUser(parsed);
        setIdToken(savedDemoToken);
        setRole(parsed.role === 'admin' ? 'admin' : 'user');
        setLoading(false);
        return;
      } catch (e) {
        localStorage.removeItem('resumecraft_demo_user');
        localStorage.removeItem('resumecraft_demo_token');
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser({
          uid: currentUser.uid,
          email: currentUser.email,
          displayName: currentUser.displayName,
          photoURL: currentUser.photoURL,
        });
        await syncUserWithBackend(currentUser, false);
      } else if (!savedDemoToken) {
        setUser(null);
        setIdToken(null);
        setRole('user');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async (asAdmin: boolean = false) => {
    localStorage.removeItem('resumecraft_demo_user');
    localStorage.removeItem('resumecraft_demo_token');
    try {
      const result = await signInWithPopup(auth, googleAuthProvider);
      setUser({
        uid: result.user.uid,
        email: result.user.email,
        displayName: result.user.displayName,
        photoURL: result.user.photoURL,
      });
      await syncUserWithBackend(result.user, asAdmin);
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user' || err.message?.includes('popup-closed-by-user')) {
        // User closed the popup, cancel gracefully
        return;
      }
      console.warn('Google sign-in popup encountered error or restriction:', err.code || err.message);
      // If running inside restricted iframe where popup is blocked, provide informative error
      if (err.code === 'auth/popup-blocked') {
        throw new Error('Google sign-in popup was blocked by your browser. Please allow popups or use email/password.');
      }
      throw err;
    }
  };

  // Standard Email & Password Sign In
  const signInWithEmail = async (email: string, pass: string) => {
    if (email.toLowerCase() === 'admin@resumecraft.ai' || email.toLowerCase() === 'candidate@resumecraft.ai') {
      return demoLogin(email.toLowerCase() === 'admin@resumecraft.ai' ? 'admin' : 'candidate', email, pass);
    }

    localStorage.removeItem('resumecraft_demo_user');
    localStorage.removeItem('resumecraft_demo_token');

    // Authenticate directly against the app database (AlaSQL / Cloud SQL)
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pass }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Invalid email/username or password. Please verify your credentials.');
    }

    const data = await res.json();
    const appUser: AppUser & { role: 'user' | 'admin' } = {
      uid: data.user.uid,
      email: data.user.email,
      displayName: data.user.displayName,
      username: data.user.username,
      role: data.user.role,
    };

    setUser(appUser);
    setIdToken(data.token);
    setRole(data.user.role);
    localStorage.setItem('resumecraft_demo_user', JSON.stringify(appUser));
    localStorage.setItem('resumecraft_demo_token', data.token);
  };

  // Demo Login (Admin or Candidate)
  const demoLogin = async (accountType: 'admin' | 'candidate', email?: string, password?: string) => {
    try {
      const res = await fetch('/api/auth/demo-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountType, email, password }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Demo login failed');
      }

      const data = await res.json();
      const appUser: AppUser & { role: 'user' | 'admin' } = {
        uid: data.user.uid,
        email: data.user.email,
        displayName: data.user.displayName,
        role: data.user.role,
      };

      setUser(appUser);
      setIdToken(data.token);
      setRole(data.user.role);

      localStorage.setItem('resumecraft_demo_user', JSON.stringify(appUser));
      localStorage.setItem('resumecraft_demo_token', data.token);
    } catch (err: any) {
      console.error('Demo login failed:', err);
      throw err;
    }
  };

  const registerWithEmail = async (
    email: string,
    pass: string,
    displayName: string,
    profileDetails?: RegistrationDetails
  ) => {
    localStorage.removeItem('resumecraft_demo_user');
    localStorage.removeItem('resumecraft_demo_token');

    // Register directly in app database (AlaSQL / Cloud SQL)
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        password: pass,
        firstName: profileDetails?.firstName || displayName.split(' ')[0] || '',
        lastName: profileDetails?.lastName || displayName.split(' ').slice(1).join(' ') || '',
        username: profileDetails?.username || email.split('@')[0],
        contact: profileDetails?.contact || '',
        birthdate: profileDetails?.birthdate || '',
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Registration failed');
    }

    setUser(null);
    setIdToken(null);
    setRole('user');
  };

  // LinkedIn Sign In & Profile Link
  const signInWithLinkedInMock = async (linkedinData: any) => {
    // Auto-login with candidate demo account or current user and sync profile
    if (!user) {
      await demoLogin('candidate');
    }
    const token = idToken || localStorage.getItem('resumecraft_demo_token');
    if (token) {
      await fetch('/api/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(linkedinData),
      });
    }
  };

  const signOut = async () => {
    localStorage.removeItem('resumecraft_demo_user');
    localStorage.removeItem('resumecraft_demo_token');
    try {
      await fbSignOut(auth);
    } catch (err) {
      console.error('Firebase sign-out error:', err);
    } finally {
      setUser(null);
      setIdToken(null);
      setRole('user');
    }
  };

  const authFetch = async (url: string, options: RequestInit = {}): Promise<Response> => {
    let token = idToken;
    if (!token) {
      token = localStorage.getItem('resumecraft_demo_token');
    }

    const headers = new Headers(options.headers || {});
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }

    return fetch(url, {
      ...options,
      headers,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        idToken,
        loading,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        signInWithLinkedInMock,
        demoLogin,
        signOut,
        authFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
