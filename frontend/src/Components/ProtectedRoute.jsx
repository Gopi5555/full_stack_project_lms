import { Navigate } from "react-router-dom";
import { getUser } from "../auth";

// UI guard only. The backend must still check every request.
function ProtectedRoute({ role, children }) {
  const user = getUser();
  if (!user?.token) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    return <Navigate to={user.role === "ADMIN" ? "/admin" : "/student"} replace />;
  }
  return children;
}

export default ProtectedRoute;
