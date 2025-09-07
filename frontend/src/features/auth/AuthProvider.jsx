import { createContext, useContext, useEffect, useState } from "react";

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  // load from localStorage on first render
  useEffect(() => {
    const rawUser = localStorage.getItem("flashback_user");
    if (rawUser) setUser(JSON.parse(rawUser));
    setReady(true);
  }, []);

  // call this after signup/login
  const applyAuth = ({ user, token }) => {
    localStorage.setItem("flashback_user", JSON.stringify(user));
    localStorage.setItem("flashback_token", token);
    setUser(user);
  };

  const logout = () => {
    localStorage.removeItem("flashback_user");
    localStorage.removeItem("flashback_token");
    setUser(null);
  };

  return (
    <AuthCtx.Provider
      value={{ user, isAuthed: !!user, applyAuth, logout, ready }}
    >
      {children}
    </AuthCtx.Provider>
  );
}
