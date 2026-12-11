import { createContext, useContext, useState } from "react";
import api from "../services/api";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {

  const [organization, setOrganization] = useState(() => {
    try { return JSON.parse(localStorage.getItem("event_org")); } catch { return null; }
  });

  async function authenticate(endpoint, data) {
    const { data: result } = await api.post(`/auth/${endpoint}`, data);
    localStorage.setItem("event_token", result.token);
    localStorage.setItem("event_org", JSON.stringify(result.organization));
    setOrganization(result.organization);
  }

  function logout() {
    localStorage.removeItem("event_token"); 
    localStorage.removeItem("event_org"); 
    setOrganization(null);
  }
  return <AuthContext.Provider value={{ organization, authenticate, logout }}>
          {children}
        </AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
