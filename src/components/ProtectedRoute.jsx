import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-sail flex items-center justify-center">
        <p className="text-ink-soft/50 text-sm font-mono">Loading…</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace />;

  return children;
}
