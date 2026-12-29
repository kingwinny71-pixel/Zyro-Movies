import { onAuthStateChanged, type User } from 'firebase/auth';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  checkAdminStatus,
  ensureUserProfile,
  logoutUser,
  registerWithEmail,
  resendVerificationEmail,
  signInWithEmail,
  signInWithGoogle,
  updateUserProfileSettings,
} from '../services/authService';
import { auth } from '../services/firebase';
import type { UserProfile, VideoQuality } from '../types';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  authReady: boolean;
  loginWithGoogle: () => Promise<User>;
  loginWithEmail: (email: string, password: string) => Promise<User>;
  register: (displayName: string, email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  resendVerification: () => Promise<void>;
  updateSettings: (updates: {
    displayName: string;
    photoURL?: string;
    preferredQuality: VideoQuality;
    autoplayTrailers: boolean;
  }) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  const hydratingUidRef = useRef<string | null>(null);

  const hydrateUser = useCallback(async (firebaseUser: User | null, force = false) => {
    setUser(firebaseUser);
    if (!firebaseUser) {
      hydratingUidRef.current = null;
      setProfile(null);
      setIsAdmin(false);
      setAuthReady(true);
      return;
    }

    if (!force && hydratingUidRef.current === `${firebaseUser.uid}_${firebaseUser.emailVerified}`) {
      setAuthReady(true);
      return;
    }
    hydratingUidRef.current = `${firebaseUser.uid}_${firebaseUser.emailVerified}`;

    try {
      const [userProfile, adminFlag] = await Promise.all([
        firebaseUser.emailVerified ? ensureUserProfile(firebaseUser) : Promise.resolve(null),
        checkAdminStatus(firebaseUser),
      ]);
      setProfile(userProfile);
      setIsAdmin(adminFlag);
    } catch (err) {
      console.error('Auth hydration error:', err);
      hydratingUidRef.current = null;
      setProfile(null);
      setIsAdmin(false);
    } finally {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      void hydrateUser(firebaseUser);
    });
    return unsubscribe;
  }, [hydrateUser]);

  const loginWithGoogle = useCallback(async () => {
    const signedIn = await signInWithGoogle();
    await hydrateUser(signedIn);
    return signedIn;
  }, [hydrateUser]);

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      const signedIn = await signInWithEmail(email, password);
      await hydrateUser(signedIn);
      return signedIn;
    },
    [hydrateUser]
  );

  const register = useCallback(
    async (displayName: string, email: string, password: string) => {
      const created = await registerWithEmail(displayName, email, password);
      await hydrateUser(created);
      return created;
    },
    [hydrateUser]
  );

  const logout = useCallback(async () => {
    await logoutUser();
    hydratingUidRef.current = null;
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
  }, []);

  const resendVerification = useCallback(async () => {
    if (auth.currentUser) {
      await resendVerificationEmail(auth.currentUser);
    }
  }, []);

  const updateSettings = useCallback(
    async (updates: {
      displayName: string;
      photoURL?: string;
      preferredQuality: VideoQuality;
      autoplayTrailers: boolean;
    }) => {
      if (!user) throw new Error('Not authenticated.');
      await updateUserProfileSettings(user.uid, updates);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              displayName: updates.displayName.trim().slice(0, 80),
              photoURL: updates.photoURL?.trim() || '',
              preferredQuality: updates.preferredQuality,
              autoplayTrailers: updates.autoplayTrailers,
              updatedAt: new Date(),
            }
          : prev
      );
    },
    [user]
  );

  const refreshProfile = useCallback(async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      await hydrateUser(auth.currentUser, true);
    }
  }, [hydrateUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        authReady,
        loginWithGoogle,
        loginWithEmail,
        register,
        logout,
        resendVerification,
        updateSettings,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
