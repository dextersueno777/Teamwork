import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  fetchSignInMethodsForEmail
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { joinUserRoom } from '../services/socketService';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5003';

// Helper function to remove undefined properties from an object
const removeUndefinedProps = (obj: any) => {
  const newObj: any = {};
  Object.keys(obj).forEach(key => {
    if (obj[key] !== undefined) {
      newObj[key] = obj[key];
    }
  });
  return newObj;
};

// User types
export interface UserProfile {
  uid: string;
  email: string | null;
  role: 'admin' | 'teacher' | 'student' | 'guest';
  displayName?: string;
  avatar?: string;
  xp: number;
  level: number;
  badges: string[];
  createdAt: Date;
  lastLoginAt: Date;
  standard?: number;
  grade?: number;
  unlockedGrades?: number[];
}

interface AuthContextType {
  currentUser: UserProfile | null;
  loading: boolean;
  signUp: (email: string, password: string, displayName?: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInAsGuest: (displayName?: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateUserProfile: (updates: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const isFirebaseAvailable = Boolean(auth && db);
  const LOCAL_AUTH_ACCOUNTS_KEY = 'gamelearn_local_auth_accounts';
  const LOCAL_AUTH_ACCOUNT_PREFIX = 'gamelearn_local_auth_account_';

  // Local storage helpers for guest users
  const storeGuestUser = (user: UserProfile) => {
    localStorage.setItem('gamelearn_guest_user', JSON.stringify(user));
  };

  const getGuestUser = (): UserProfile | null => {
    const userStr = localStorage.getItem('gamelearn_guest_user');
    if (!userStr) return null;
    try {
      const user = JSON.parse(userStr);
      return {
        ...user,
        createdAt: new Date(user.createdAt),
        lastLoginAt: new Date(user.lastLoginAt)
      };
    } catch (error) {
      console.error('Error parsing guest user from localStorage:', error);
      return null;
    }
  };

  const removeGuestUser = () => {
    localStorage.removeItem('gamelearn_guest_user');
  };

  const storeLocalAuthUser = (user: UserProfile) => {
    localStorage.setItem('gamelearn_local_auth_user', JSON.stringify(user));
  };

  const getLocalAuthUser = (): UserProfile | null => {
    const userStr = localStorage.getItem('gamelearn_local_auth_user');
    if (!userStr) return null;
    try {
      const user = JSON.parse(userStr);
      return {
        ...user,
        createdAt: new Date(user.createdAt),
        lastLoginAt: new Date(user.lastLoginAt)
      };
    } catch (error) {
      console.error('Error parsing local auth user from localStorage:', error);
      return null;
    }
  };

  const removeLocalAuthUser = () => {
    localStorage.removeItem('gamelearn_local_auth_user');
  };

  const getLocalAuthAccounts = (): Record<string, { user: UserProfile; password: string }> => {
    const raw = localStorage.getItem(LOCAL_AUTH_ACCOUNTS_KEY);
    if (!raw) return {};
    try {
      const parsed = JSON.parse(raw) as Record<string, { user: UserProfile; password: string }>;
      return parsed || {};
    } catch {
      return {};
    }
  };

  const saveLocalAuthAccounts = (accounts: Record<string, { user: UserProfile; password: string }>) => {
    localStorage.setItem(LOCAL_AUTH_ACCOUNTS_KEY, JSON.stringify(accounts));
  };

  const getPerEmailAccountKey = (email: string) => `${LOCAL_AUTH_ACCOUNT_PREFIX}${email.toLowerCase()}`;

  const savePerEmailAccount = (email: string, account: { user: UserProfile; password: string }) => {
    localStorage.setItem(getPerEmailAccountKey(email), JSON.stringify(account));
  };

  const getPerEmailAccount = (email: string): { user: UserProfile; password: string } | null => {
    const raw = localStorage.getItem(getPerEmailAccountKey(email));
    if (!raw) return null;
    try {
      return JSON.parse(raw) as { user: UserProfile; password: string };
    } catch {
      return null;
    }
  };

  const migrateLegacyLocalAuth = () => {
    const legacyUserRaw = localStorage.getItem('gamelearn_local_auth_user');
    const legacyPassword = localStorage.getItem('gamelearn_local_auth_password');

    if (!legacyUserRaw || !legacyPassword) return;

    try {
      const legacyUser = JSON.parse(legacyUserRaw) as UserProfile;
      if (!legacyUser?.email) return;

      const accounts = getLocalAuthAccounts();
      const key = legacyUser.email.toLowerCase();
      if (!accounts[key]) {
        accounts[key] = { user: legacyUser, password: legacyPassword };
        saveLocalAuthAccounts(accounts);
      }
    } catch {
      // Ignore malformed legacy data.
    }
  };

  const upsertLocalAuthAccount = (user: UserProfile, password: string) => {
    if (!user.email) return;
    const key = user.email.toLowerCase();
    const accounts = getLocalAuthAccounts();
    const account = { user, password };
    accounts[key] = account;
    saveLocalAuthAccounts(accounts);
    savePerEmailAccount(key, account);
    storeLocalAuthUser(user);
  };

  const getLocalAuthAccountByEmail = (email: string): { user: UserProfile; password: string } | null => {
    const key = email.toLowerCase();
    const accounts = getLocalAuthAccounts();
    const fromMap = accounts[key] || null;
    if (fromMap) {
      return fromMap;
    }

    const fromPerEmail = getPerEmailAccount(key);
    if (fromPerEmail) {
      accounts[key] = fromPerEmail;
      saveLocalAuthAccounts(accounts);
      return fromPerEmail;
    }

    return null;
  };

  const updateLocalAuthUser = (updates: Partial<UserProfile>) => {
    const cleanedUpdates = removeUndefinedProps(updates);
    setCurrentUser((prev) => {
      const nextUser = prev ? { ...prev, ...cleanedUpdates } : null;
      if (nextUser) {
        storeLocalAuthUser(nextUser);
        if (nextUser.email) {
          const existing = getLocalAuthAccountByEmail(nextUser.email);
          if (existing) {
            upsertLocalAuthAccount(nextUser, existing.password);
          }
        }
      }
      return nextUser;
    });
  };

  // Create guest profile (no Firebase)
  const createGuestProfile = (displayName?: string): UserProfile => {
    const guestId = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return {
      uid: guestId,
      email: null,
      role: 'guest',
      displayName: displayName || 'Guest User',
      avatar: '👤',
      xp: 0,
      level: 1,
      badges: ['guest_mode'],
      createdAt: new Date(),
      lastLoginAt: new Date(),
      standard: undefined,
      grade: undefined,
      unlockedGrades: []
    };
  };

  const createLocalAuthProfile = (email: string, displayName?: string): UserProfile => {
    const userId = `local_${email.toLowerCase()}`;
    return {
      uid: userId,
      email,
      role: 'student',
      displayName: displayName || 'New User',
      avatar: '👤',
      xp: 0,
      level: 1,
      badges: ['newbie'],
      createdAt: new Date(),
      lastLoginAt: new Date(),
      grade: undefined,
      unlockedGrades: []
    };
  };

  // Sign up with Firebase
  const signUp = async (email: string, password: string, displayName?: string) => {
    try {
      const normalizedEmail = email.trim().toLowerCase();

      if (!isFirebaseAvailable) {
        migrateLegacyLocalAuth();
        const existing = getLocalAuthAccountByEmail(normalizedEmail);
        if (existing) {
          throw new Error('This email is already registered.');
        }
        const localUser = createLocalAuthProfile(normalizedEmail, displayName);
        setCurrentUser(localUser);
        upsertLocalAuthAccount(localUser, password);
        joinUserRoom(localUser.uid);
        return;
      }

      const userCredential = await createUserWithEmailAndPassword(auth!, normalizedEmail, password);
      const user = userCredential.user;

      if (displayName) {
        await updateProfile(user, { displayName });
      }

      const userProfile: UserProfile = {
        uid: user.uid,
        email: user.email,
        role: 'student',
        displayName: displayName || user.displayName || 'New User',
        avatar: '👤',
        xp: 0,
        level: 1,
        badges: ['newbie'],
        createdAt: new Date(),
        lastLoginAt: new Date(),
        grade: undefined,
        unlockedGrades: [],
      };

      try {
        // Ensure we don't write undefined fields
        await setDoc(doc(db!, 'users', user.uid), removeUndefinedProps(userProfile));
      } catch (firestoreError) {
        console.error("Error creating user document in Firestore:", firestoreError);
        // Optionally, you might want to delete the created user if Firestore fails
        // await user.delete();
        throw new Error("Failed to create user profile in the database.");
      }

    } catch (authError: any) {
      console.error("Detailed signup error:", authError);
      if (authError.code === 'auth/email-already-in-use') {
        throw new Error('This email is already registered.');
      }
      if (authError.code === 'auth/operation-not-allowed') {
        throw new Error('Email/password sign-up is disabled in Firebase Authentication. Enable Email/Password provider first.');
      }
      if (authError.code === 'auth/invalid-email') {
        throw new Error('Please enter a valid email address.');
      }
      throw new Error(authError.message || 'An unknown error occurred during sign up.');
    }
  };

  // Sign in with Firebase
  const signIn = async (email: string, password: string) => {
    try {
      const normalizedEmail = email.trim().toLowerCase();

      if (!isFirebaseAvailable) {
        migrateLegacyLocalAuth();
        const account = getLocalAuthAccountByEmail(normalizedEmail);
        if (!account || account.password !== password) {
          throw new Error('Invalid email or password. If this is a new user, please sign up first.');
        }

        const refreshedUser = { ...account.user, lastLoginAt: new Date() };
        setCurrentUser(refreshedUser);
        storeLocalAuthUser(refreshedUser);
        upsertLocalAuthAccount(refreshedUser, account.password);
        joinUserRoom(refreshedUser.uid);
        return;
      }

      const userCredential = await signInWithEmailAndPassword(auth!, normalizedEmail, password);
      const user = userCredential.user;
      
      const userDocRef = doc(db!, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
        // If the document doesn't exist, create it. This can happen if a user
        // was created in Auth but the Firestore doc creation failed.
        console.warn(`No Firestore document found for user ${user.uid}. Creating one now.`);
        const newUserProfile: UserProfile = {
          uid: user.uid,
          email: user.email,
          role: 'student', // Default role
          displayName: user.displayName || 'New User',
          avatar: '👤',
          xp: 0,
          level: 1,
          badges: ['newbie'],
          createdAt: new Date(),
          lastLoginAt: new Date(),
          grade: undefined,
          unlockedGrades: [],
        };
        await setDoc(userDocRef, removeUndefinedProps(newUserProfile));
        setCurrentUser(newUserProfile);
        joinUserRoom(user.uid);
      } else {
        // If it exists, just update the last login time.
        await updateDoc(userDocRef, {
          lastLoginAt: serverTimestamp()
        });
      }

    } catch (error: any) {
      console.error('Sign in error:', error);
      if (
        error.code === 'auth/user-not-found' ||
        error.code === 'auth/wrong-password' ||
        error.code === 'auth/invalid-credential' ||
        error.code === 'auth/invalid-login-credentials'
      ) {
        try {
          const methods = await fetchSignInMethodsForEmail(auth!, email.trim().toLowerCase());
          if (methods.length > 0 && !methods.includes('password')) {
            throw new Error(`This account uses a different sign-in method (${methods.join(', ')}), not email/password.`);
          }
        } catch (methodCheckError: any) {
          if (methodCheckError instanceof Error && methodCheckError.message.includes('different sign-in method')) {
            throw methodCheckError;
          }
        }

        throw new Error('Invalid email or password');
      }
      if (error.code === 'auth/operation-not-allowed') {
        throw new Error('Email/password sign-in is disabled in Firebase Authentication. Enable Email/Password provider first.');
      }
      if (error.code === 'auth/too-many-requests') {
        throw new Error('Too many failed attempts. Please wait a moment and try again.');
      }
      // Re-throw other errors to be caught by the form handler
      throw error;
    }
  };

  // Sign in as guest (no Firebase)
  const signInAsGuest = async (displayName?: string) => {
    try {
      setLoading(true);
      const user = createGuestProfile(displayName);
      setCurrentUser(user);
      storeGuestUser(user);
      
      // Join guest user's socket room for real-time updates
      joinUserRoom(user.uid);
      console.log('Welcome! You can explore as a guest. Sign up to save your progress! 👋');
    } catch (error: any) {
      console.error('Guest sign in error:', error);
      console.log('Failed to sign in as guest. Please try again.');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Sign out (handles both Firebase and guest users)
  const signOut = async () => {
    try {
      if (currentUser?.role === 'guest') {
        // Guest user - just clear local storage
        setCurrentUser(null);
        removeGuestUser();
        removeLocalAuthUser();
      } else if (!isFirebaseAvailable) {
        setCurrentUser(null);
        removeLocalAuthUser();
      } else {
        // Firebase user - sign out from Firebase when available
        if (auth) {
          await firebaseSignOut(auth);
        }
        setCurrentUser(null);
      }
      console.log('Signed out successfully! 👋');
    } catch (error) {
      console.error('Sign out error:', error);
      console.log('Failed to sign out. Please try again.');
    }
  };

  // Update user profile
  const updateUserProfile = async (updates: Partial<UserProfile>) => {
    if (!currentUser) return;

    try {
      const cleanedUpdates = removeUndefinedProps(updates);

      if (currentUser.role === 'guest') {
        const updatedGuest = { ...currentUser, ...cleanedUpdates };
        setCurrentUser(updatedGuest);
        storeGuestUser(updatedGuest);
        return;
      }

      if (!isFirebaseAvailable) {
        updateLocalAuthUser(cleanedUpdates);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/users/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: currentUser.uid,
          updates: cleanedUpdates
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to update profile');
      }

      setCurrentUser(prev => prev ? { ...prev, ...cleanedUpdates } : null);
    } catch (error) {
      console.error('Error updating user profile:', error);

      if (currentUser.role !== 'guest') {
        updateLocalAuthUser(updates);
        return;
      }

      throw new Error('Failed to update profile.');
    }
  };

  // Listen for Firebase auth state changes
  useEffect(() => {
    if (!auth || !db) {
      setCurrentUser(getLocalAuthUser() || getGuestUser());
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        if (user) {
          const userDocRef = doc(db!, 'users', user.uid);
          const userDoc = await getDoc(userDocRef);

          if (userDoc.exists()) {
            const userData = userDoc.data() as UserProfile;
            setCurrentUser({
              ...userData,
              uid: user.uid,
              email: user.email,
              displayName: user.displayName || userData.displayName,
              grade: (userData as any).grade || (userData as any).standard,
              unlockedGrades: Array.isArray((userData as any).unlockedGrades) ? (userData as any).unlockedGrades : [],
            });
            
            // Update last login time without saving undefined fields
            await updateDoc(userDocRef, {
              lastLoginAt: serverTimestamp()
            });

            joinUserRoom(user.uid);
          } else {
            // If the document doesn't exist, create it. This can happen if a user
            // was created in Auth but the Firestore doc creation failed.
            console.warn(`No Firestore document found for user ${user.uid}. Creating one now.`);
            const newUserProfile: UserProfile = {
              uid: user.uid,
              email: user.email,
              role: 'student', // Default role
              displayName: user.displayName || 'New User',
              avatar: '👤',
              xp: 0,
              level: 1,
              badges: ['newbie'],
              createdAt: new Date(),
              lastLoginAt: new Date(),
              grade: undefined,
              unlockedGrades: [],
            };
            await setDoc(userDocRef, removeUndefinedProps(newUserProfile));
            setCurrentUser(newUserProfile);
            joinUserRoom(user.uid);
          }
        } else {
          // User is signed out
          const guest = getGuestUser();
          setCurrentUser(guest);
        }
      } catch (error) {
        console.error('Error in auth state change:', error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ currentUser, loading, signUp, signIn, signInAsGuest, signOut, updateUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
};