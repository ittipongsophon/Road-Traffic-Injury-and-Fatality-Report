import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signInWithGoogleIdToken,
  signOutUser,
} from '../lib/firebase';
import { FIELD_LIMITS, Region, sanitizeText, UserProfile } from '../types/report';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  signingIn: boolean;
  authError: string | null;
  signIn: () => Promise<void>;
  signInWithIdToken: (idToken: string) => Promise<void>;
  signOut: () => Promise<void>;
  saveProfile: (input: {
    displayName: string;
    agency: string;
    province: string;
    region: Region;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError(null);

      if (!nextUser) {
        setProfile(null);
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      const emailAdmin =
        Boolean(nextUser.emailVerified) &&
        nextUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

      try {
        // Check admin registry doc
        let dbAdmin = false;
        try {
          const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
          dbAdmin = adminSnap.exists();
        } catch {
          dbAdmin = false;
        }
        setIsAdmin(emailAdmin || dbAdmin);

        // Fetch or initialize officer profile at /users/{uid}
        const userDocRef = doc(db, 'users', nextUser.uid);
        const snap = await getDoc(userDocRef);
        if (snap.exists()) {
          setProfile(snap.data() as UserProfile);
        } else if (nextUser.email && nextUser.emailVerified) {
          const initialProfile = {
            uid: nextUser.uid,
            displayName: sanitizeText(
              nextUser.displayName || nextUser.email.split('@')[0] || 'เจ้าหน้าที่รายงาน',
              FIELD_LIMITS.displayNameMax,
            ),
            email: nextUser.email,
            agency: 'งานผู้ป่วยอุบัติเหตุและฉุกเฉิน โรงพยาบาลบุรีรัมย์',
            province: 'บุรีรัมย์',
            region: 'ตะวันออกเฉียงเหนือ' as Region,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userDocRef, initialProfile);
          setProfile({
            uid: initialProfile.uid,
            displayName: initialProfile.displayName,
            email: initialProfile.email,
            agency: initialProfile.agency,
            province: initialProfile.province,
            region: initialProfile.region,
          });
        }
      } catch (error) {
        console.error('Failed to load officer profile:', error);
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  const formatAuthError = (error: unknown): string | null => {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('popup-closed-by-user')) {
      return null;
    }
    if (message.includes('unauthorized-domain')) {
      return 'โดเมนนี้ยังไม่ได้รับอนุญาตใน Firebase Authentication กรุณาเพิ่มโดเมนใน Authorized domains';
    }
    if (message.includes('invalid-credential')) {
      return 'โทเค็นยืนยันตัวตนไม่ถูกต้อง กรุณาตรวจสอบ OAuth Client ID หรือกดเข้าสู่ระบบใหม่อีกครั้ง';
    }
    return 'ไม่สามารถเข้าสู่ระบบได้ กรุณาลองใหม่อีกครั้งหรืออนุญาตป๊อปอัปของเบราว์เซอร์';
  };

  const signIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (error) {
      const formatted = formatAuthError(error);
      if (formatted) {
        setAuthError(formatted);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const signInWithIdToken = async (idToken: string) => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogleIdToken(idToken);
    } catch (error) {
      const formatted = formatAuthError(error);
      if (formatted) {
        setAuthError(formatted);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const signOut = async () => {
    await signOutUser();
  };

  const saveProfile = async (input: {
    displayName: string;
    agency: string;
    province: string;
    region: Region;
  }) => {
    if (!user) return;
    const path = `users/${user.uid}`;
    const displayName = sanitizeText(input.displayName, FIELD_LIMITS.displayNameMax);
    const agency = sanitizeText(input.agency, FIELD_LIMITS.agencyMax);
    const province = sanitizeText(input.province, FIELD_LIMITS.provinceMax);

    try {
      const ref = doc(db, 'users', user.uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, {
          displayName,
          agency,
          province,
          region: input.region,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          uid: user.uid,
          displayName,
          email: user.email || '',
          agency,
          province,
          region: input.region,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setProfile((prev) => ({
        uid: user.uid,
        email: prev?.email || user.email || '',
        displayName,
        agency,
        province,
        region: input.region,
      }));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        isAdmin,
        signingIn,
        authError,
        signIn,
        signInWithIdToken,
        signOut,
        saveProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
