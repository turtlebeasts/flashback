import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthProvider";

export default function ProtectedRoute() {
  const { isAuthed, ready } = useAuth();
  if (!ready) return <div className="text-gray-400">Loading…</div>;
  return isAuthed ? <Outlet /> : <Navigate to="/auth/login" replace />;
}
