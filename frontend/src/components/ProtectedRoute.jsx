import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";


export default function ProtectedRoute({ children }) {
  const { organization } = useAuth();
  return organization ? children : <Navigate to="/login" replace />;
}
