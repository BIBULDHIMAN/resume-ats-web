import { Navigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0618] text-purple-200">
        <div className="glass-card flex items-center gap-3 rounded-2xl px-5 py-3 text-sm font-medium">
          <Loader2 className="h-4 w-4 animate-spin text-fuchsia-400" />
          Loading workspace...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
