// src/contexts/auth-context.tsx
"use client";

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  type User as FirebaseUser
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import type { User } from '@/lib/types';
import { getUser, createUser, updateUser as updateFirestoreUser } from '@/lib/firestore-service';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { serverTimestamp } from 'firebase/firestore';

type UserSignupData = {
    name: string;
    school: string;
    role: 'student' | 'teacher';
}
interface AuthContextType {
  isLoggedIn: boolean;
  user: User | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{success: boolean, error?: string}>;
  logout: () => void;
  signup: (email: string, password: string, data: UserSignupData) => Promise<{success: boolean, error?: string}>;
  updateUser: (newUserData: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// A placeholder for creating user data when it doesn't exist in firestore.
// This should ideally not be called if signup flow is correct.
const createNewUserFromFirebaseAuth = async (fbUser: FirebaseUser): Promise<User> => {
    const newUser: User = {
        id: fbUser.uid,
        name: fbUser.displayName || fbUser.email!, // Fallback to email if name isn't set
        displayName: fbUser.displayName || fbUser.email!.split('@')[0],
        email: fbUser.email!,
        role: fbUser.email!.endsWith('@moe-dl.edu.my') ? 'student' : 'teacher',
        avatarUrl: `https://picsum.photos/seed/${fbUser.uid}/200/200`,
        level: 1,
        exp: 0,
        points: 0,
        studyBucks: 0,
        school: "Not Set",
        aboutMe: "",
        interests: [],
        contributions: 0,
        commentsCount: 0,
        createdAt: serverTimestamp(),
    };
    await createUser(newUser);
    return newUser;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        let appUser = await getUser(fbUser.uid);
        // If user exists in Firebase Auth but not in Firestore DB, create it.
        if (!appUser) {
            console.log("User not found in Firestore, creating new profile...");
            appUser = await createNewUserFromFirebaseAuth(fbUser);
        }
        setUser(appUser);
        setIsLoggedIn(true);
      } else {
        setUser(null);
        setIsLoggedIn(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return { success: true };
    } catch (error: any) {
      setLoading(false);
      return { success: false, error: error.message };
    }
  };
  
  const signup = async (email: string, password: string, data: UserSignupData) => {
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const fbUser = userCredential.user;
      
      const newUser: User = {
        id: fbUser.uid,
        name: data.name,
        displayName: data.name,
        email: fbUser.email!,
        role: data.role,
        avatarUrl: `https://picsum.photos/seed/${fbUser.uid}/200/200`,
        level: 1,
        exp: 0,
        points: 0,
        studyBucks: 0,
        school: data.school,
        aboutMe: "",
        interests: [],
        contributions: 0,
        commentsCount: 0,
        createdAt: serverTimestamp(),
      };
      
      await createUser(newUser);
      setUser(newUser);
      setIsLoggedIn(true);
      
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    } finally {
        setLoading(false);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setFirebaseUser(null);
    setIsLoggedIn(false);
    router.push('/login');
  };

  const updateUser = async (newUserData: Partial<User>) => {
    if (!user) return;
    const updatedUser = { ...user, ...newUserData };
    setUser(updatedUser);
    await updateFirestoreUser(user.id, newUserData);
  };
  
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ isLoggedIn, user, firebaseUser, loading, login, logout, signup, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
