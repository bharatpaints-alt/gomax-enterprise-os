import React, { createContext, useContext, useState, useEffect } from "react";
import { UserRole } from "../types";

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  avatar?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  selectedRole: UserRole;
  setSelectedRole: (role: UserRole) => void;
  login: (username: string, password: string) => Promise<AuthUser | null>;
  logout: () => void;
  rememberMe: boolean;
  setRememberMe: (val: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const DEMO_USERS: AuthUser[] = [
  { 
    id: "superadmin", 
    name: "Sanjay Singhania", 
    username: "superadmin", 
    role: "Super Admin",
    avatar: "SS" 
  },
  { 
    id: "admin", 
    name: "Preeti Mehra", 
    username: "admin", 
    role: "Admin",
    avatar: "PM" 
  },
  { 
    id: "manager", 
    name: "Vikram Malhotra", 
    username: "manager", 
    role: "Sales Manager",
    avatar: "VM" 
  },
  { 
    id: "employee", 
    name: "Aryan Sharma", 
    username: "employee", 
    role: "TSM",
    avatar: "AS" 
  },
  { 
    id: "dealer", 
    name: "Suresh Gupta", 
    username: "dealer", 
    role: "Dealer",
    avatar: "SG" 
  },
];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem("gomax_auth_user");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const [selectedRole, setSelectedRole] = useState<UserRole>(() => {
    const saved = localStorage.getItem("gomax_last_selected_role");
    return (saved as UserRole) || "Super Admin";
  });

  const [rememberMe, setRememberMe] = useState(() => {
    return localStorage.getItem("gomax_remember_me") === "true";
  });

  // Keep track of last selected role to make workflow faster for clients
  useEffect(() => {
    localStorage.setItem("gomax_last_selected_role", selectedRole);
  }, [selectedRole]);

  const login = async (username: string, password: string): Promise<AuthUser | null> => {
    // Artificial fast network lag for high fidelity simulation
    await new Promise((resolve) => setTimeout(resolve, 800));

    const lowercaseUser = username.toLowerCase();
    
    // Check match from credentials database
    const matched = DEMO_USERS.find(
      (u) => 
        u.username.toLowerCase() === lowercaseUser && 
        password === "1234"
    );

    if (matched) {
      setSelectedRole(matched.role);
      setUser(matched);
      if (rememberMe) {
        localStorage.setItem("gomax_auth_user", JSON.stringify(matched));
        localStorage.setItem("gomax_remember_me", "true");
      } else {
        localStorage.removeItem("gomax_auth_user");
        localStorage.setItem("gomax_remember_me", "false");
      }
      return matched;
    }
    
    return null;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("gomax_auth_user");
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        selectedRole, 
        setSelectedRole, 
        login, 
        logout,
        rememberMe,
        setRememberMe
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider scope");
  }
  return context;
}
