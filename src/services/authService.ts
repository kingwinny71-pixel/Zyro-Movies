import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import type { UserProfile, VideoQuality } from '../types';
import { BOOTSTRAP_ADMIN_EMAIL } from '../utils/catalog';
import { sanitizeOptionalUrl } from '../utils/format';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  return result.user;
}

export async function registerWithEmail(
  displayName: string,
  email: string,
  password: string
): Promise<User> {
  const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const safeName = displayName.trim().slice(0, 80) || email.split('@')[0] || 'Viewer';
  await updateProfile(result.user, { displayName: safeName });
  try {
    await sendEmailVerification(result.user);
  } catch {
    // Non-fatal if verification mail cannot be sent immediately
  }
  return result.user;
}

export async function resendVerificationEmail(user: User): Promise<void> {
  await sendEmailVerification(user);
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

export async function ensureUserProfile(user: User): Promise<UserProfile | null> {
  if (!user.emailVerified) {
    return null;
  }
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const email = (user.email || '').trim().slice(0, 254);
    const displayName = (user.displayName || email.split('@')[0] || 'Member').trim().slice(0, 80);
    const photoURL = sanitizeOptionalUrl(user.photoURL || '');
    const profilePayload = {
      uid: user.uid,
      displayName,
      email,
      photoURL,
      preferredQuality: 'auto' as VideoQuality,
      autoplayTrailers: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, profilePayload);
    return {
      ...profilePayload,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? (snap.data() as UserProfile) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateUserProfileSettings(
  uid: string,
  updates: {
    displayName: string;
    photoURL?: string;
    preferredQuality: VideoQuality;
    autoplayTrailers: boolean;
  }
): Promise<void> {
  const path = `users/${uid}`;
  const cleanName = updates.displayName.trim().slice(0, 80);
  if (!cleanName) {
    throw new Error('Display name cannot be empty.');
  }
  const payload = {
    displayName: cleanName,
    photoURL: sanitizeOptionalUrl(updates.photoURL || ''),
    preferredQuality: updates.preferredQuality,
    autoplayTrailers: Boolean(updates.autoplayTrailers),
    updatedAt: serverTimestamp(),
  };
  try {
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      await updateDoc(userRef, payload);
    } else if (auth.currentUser && auth.currentUser.uid === uid && auth.currentUser.emailVerified) {
      await setDoc(userRef, {
        uid,
        displayName: cleanName,
        email: (auth.currentUser.email || '').trim().slice(0, 254),
        photoURL: payload.photoURL,
        preferredQuality: payload.preferredQuality,
        autoplayTrailers: payload.autoplayTrailers,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      throw new Error('Please verify your email address before updating account settings.');
    }
    if (auth.currentUser && auth.currentUser.uid === uid) {
      await updateProfile(auth.currentUser, {
        displayName: cleanName,
        photoURL: payload.photoURL || null,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function checkAdminStatus(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}
