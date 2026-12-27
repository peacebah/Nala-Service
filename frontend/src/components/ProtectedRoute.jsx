import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  const roles = user?.roles?.length ? user.roles : [user?.role];
  if (allowedRoles.length && !allowedRoles.some(role => roles.includes(role))) return <Navigate to="/" replace />;
  return children;
}
