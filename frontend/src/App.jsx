import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import Events from "./pages/Events";
import EventForm from "./components/EventForm";
import PublicEvent from "./pages/PublicEvent";
import LandingPageBuilder from "./pages/LandingPageBuilder";
import EventManage from "./pages/EventManage";
import Admin from "./pages/Admin";

export default function App(){
  return <AuthProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<AuthPage mode="login"/>}/>
        <Route path="/admin" element={<Admin/>}/>
        <Route path="/register" element={<AuthPage mode="register"/>}/>
        <Route path="/event/:slug" element={<PublicEvent/>}/>
        <Route element={<ProtectedRoute><DashboardLayout/>
        </ProtectedRoute>}>
          <Route path="/" element={<Dashboard/>}/>
          <Route path="/events" element={<Events/>}/>
          <Route path="/events/new" element={<EventForm/>}/>
          <Route path="/events/:id/edit" element={<EventForm/>}/>
          <Route path="/events/:id/manage" element={<EventManage/>}/>
          <Route path="/events/:id/builder" element={<LandingPageBuilder/>}/>
        </Route>
        <Route path="*" element={<AuthPage mode="login"/>}/>
      </Routes>
    </BrowserRouter>
  </AuthProvider>}


