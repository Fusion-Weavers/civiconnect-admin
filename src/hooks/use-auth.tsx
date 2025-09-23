"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { doc, getDoc, onSnapshot, DocumentSnapshot, collection, query, where, getDocs } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { auth, db } from "@/lib/firebase";
import { migrateUserRole } from "@/lib/role-migration";
import type {
  User,
  UserRole,
  LegacyUserRole,
  MigrationResult,
} from "@/lib/types";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  role: UserRole | null;
  redirectToRoleDashboard: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  role: null,
  redirectToRoleDashboard: () => { },
});

// Role migration mapping logic is now in @/lib/role-migration

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Function to redirect user to appropriate dashboard based on role
  const redirectToRoleDashboard = () => {
    if (!role) return;

    switch (role) {
      case "state_admin":
        router.push("/state/dashboard");
        break;
      case "district_officer":
        router.push("/district/dashboard");
        break;
      default:
        router.push("/dashboard"); // Fallback to legacy dashboard
    }
  };

  // Migration logic is now handled by @/lib/role-migration

  useEffect(() => {
    let userUnsubscribe: (() => void) | null = null;

    const authUnsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      // Clean up previous user listener if it exists
      if (userUnsubscribe) {
        userUnsubscribe();
        userUnsubscribe = null;
      }

      if (firebaseUser) {
        // First, try to find user by Firebase Auth UID (new clean ID structure)
        try {
          const usersQuery = query(
            collection(db, "users"),
            where("uid", "==", firebaseUser.uid)
          );
          const usersSnapshot = await getDocs(usersQuery);

          if (!usersSnapshot.empty) {
            // Found user with clean ID structure
            const userDoc = usersSnapshot.docs[0];
            const userDocRef = doc(db, "users", userDoc.id);

            userUnsubscribe = onSnapshot(userDocRef, (userDoc: DocumentSnapshot) => {
              if (userDoc.exists()) {
                const userData = userDoc.data() as User;
                setUser(userData);
                setRole(userData.role);
                document.cookie = `user-role=${userData.role}; path=/; max-age=3600`;
                document.cookie = `firebase-auth-token=true; path=/; max-age=3600`;
              } else {
                setUser(null);
                setRole(null);
                document.cookie = "firebase-auth-token=; path=/; max-age=-1;";
                document.cookie = "user-role=; path=/; max-age=-1;";
              }
              setLoading(false);
            });
          } else {
            // Fallback: try old UID-based document ID (legacy users)
            const userDocRef = doc(db, "users", firebaseUser.uid);

            userUnsubscribe = onSnapshot(userDocRef, (userDoc: DocumentSnapshot) => {
              if (userDoc.exists()) {
                const userData = userDoc.data() as User;
                const userRole = userData.role;
                const legacyRoles: LegacyUserRole[] = [
                  "super_admin",
                  "dept_head",
                  "field_officer",
                  "viewer",
                ];

                if (legacyRoles.includes(userRole as LegacyUserRole)) {
                  console.log(
                    `Migrating user ${firebaseUser.uid} from legacy role ${userRole}`
                  );
                  migrateUserRole(
                    firebaseUser.uid,
                    userRole as LegacyUserRole
                  ).then((migrationResult) => {
                    if (!migrationResult.success) {
                      console.error("Migration failed:", migrationResult.errors);
                      setUser(userData);
                      setRole(userData.role);
                      document.cookie = `user-role=${userData.role}; path=/; max-age=3600`;
                    }
                    // After migration, onSnapshot will trigger again with the updated data
                  });
                } else {
                  setUser(userData);
                  setRole(userData.role);
                  document.cookie = `user-role=${userData.role}; path=/; max-age=3600`;
                }
                document.cookie = `firebase-auth-token=true; path=/; max-age=3600`;
              } else {
                console.log("User document not found in both clean ID and legacy patterns");
                setUser(null);
                setRole(null);
                document.cookie = "firebase-auth-token=; path=/; max-age=-1;";
                document.cookie = "user-role=; path=/; max-age=-1;";
              }
              setLoading(false);
            });
          }
        } catch (error) {
          console.error("Error finding user:", error);
          setUser(null);
          setRole(null);
          document.cookie = "firebase-auth-token=; path=/; max-age=-1;";
          document.cookie = "user-role=; path=/; max-age=-1;";
          setLoading(false);
        }
      } else {
        setUser(null);
        setRole(null);
        document.cookie = "firebase-auth-token=; path=/; max-age=-1;";
        document.cookie = "user-role=; path=/; max-age=-1;";
        setLoading(false);
      }
    });

    return () => {
      authUnsubscribe();
      if (userUnsubscribe) {
        userUnsubscribe();
      }
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, role, redirectToRoleDashboard }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
