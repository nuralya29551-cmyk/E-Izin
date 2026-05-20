import React, { createContext, useContext, useEffect, useState, useRef } from "react";
import { onAuthStateChanged, User, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/src/lib/firebase";

interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: "student" | "admin";
  class?: string;
  studentId?: string;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isLoggingIn = useRef(false);

  useEffect(() => {
    let unsubUser: (() => void) | null = null;
    let unsubAdmin: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setUser(user);
      
      if (unsubUser) { unsubUser(); unsubUser = null; }
      if (unsubAdmin) { unsubAdmin(); unsubAdmin = null; }

      if (user) {
        setError(null);
        
        // Use onSnapshot to handle offline/online transitions automatically
        unsubUser = onSnapshot(doc(db, "users", user.uid), (userDoc) => {
          const isAdminByEmail = user.email === "nur.alya29551@smk.belajar.id";
          
          // We also need admin info
          unsubAdmin = onSnapshot(doc(db, "admins", user.uid), (adminDoc) => {
            const adminExists = adminDoc.exists() || isAdminByEmail;
            setIsAdmin(adminExists);

            if (userDoc.exists()) {
              setProfile({ 
                ...(userDoc.data() as UserProfile), 
                role: adminExists ? "admin" : "student" 
              });
            } else {
              setProfile({
                uid: user.uid,
                name: user.displayName || "Anonymous",
                email: user.email || "",
                role: adminExists ? "admin" : "student",
              });
            }
            setLoading(false);
          }, (err) => {
            console.warn("Admin watch error:", err);
            // Fallback for admin check if offline and not in cache
            const isAdminByEmailFallback = user.email === "nur.alya29551@smk.belajar.id";
            setIsAdmin(isAdminByEmailFallback);
            setLoading(false);
          });
        }, (err) => {
          console.warn("User watch error:", err);
          if (err.message?.includes('offline') || err.code === 'unavailable') {
            setError("Mode Offline: Menggunakan data lokal.");
          }
          setLoading(false);
        });
      } else {
        setProfile(null);
        setIsAdmin(false);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubUser) unsubUser();
      if (unsubAdmin) unsubAdmin();
    };
  }, []);

  const login = async () => {
    if (isLoggingIn.current) return;
    
    isLoggingIn.current = true;
    setError(null);
    
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error("Login Error:", err);
      if (err.code === "auth/cancelled-popup-request") {
        // Ignore this error as it means another popup was opened
        return;
      }
      if (err.code === "auth/popup-closed-by-user") {
        setError("Login dibatalkan oleh pengguna.");
      } else {
        setError("Gagal login: " + err.message);
      }
    } finally {
      isLoggingIn.current = false;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setError(null);
    } catch (err: any) {
      console.error("Logout Error:", err);
      setError("Gagal logout.");
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, isAdmin, login, logout, error }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
