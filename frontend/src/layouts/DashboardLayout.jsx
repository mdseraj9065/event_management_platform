import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { CalendarDays, LayoutDashboard, Plus, LogOut, Ticket } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function DashboardLayout() {
  const { organization, logout } = useAuth(); 
  const navigate = useNavigate();
  const link = "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium";
  
  return <div className="min-h-screen md:flex">
    <aside className="w-full bg-slate-950 p-5 text-white md:min-h-screen md:w-64">
      <div className="mb-8 text-2xl font-black tracking-tight">evently<span className="text-indigo-400">.</span></div>
      <p className="mb-3 px-4 text-xs uppercase tracking-widest text-slate-500">Workspace</p>
      <nav className="space-y-2">
        <NavLink to="/" end className={({isActive})=>`${link} ${isActive?"bg-indigo-600":"text-slate-300 hover:bg-slate-800"}`}><LayoutDashboard size={18}/>Overview</NavLink>
        <NavLink to="/events" className={({isActive})=>`${link} ${isActive?"bg-indigo-600":"text-slate-300 hover:bg-slate-800"}`}><CalendarDays size={18}/>My events</NavLink>
        <NavLink to="/events/new" className={({isActive})=>`${link} ${isActive?"bg-indigo-600":"text-slate-300 hover:bg-slate-800"}`}><Plus size={18}/>Create event</NavLink>
      </nav>
      <div className="mt-10 border-t border-slate-800 pt-5">
        <div className="truncate px-4 text-sm font-semibold">{organization?.name}</div>
        <div className="truncate px-4 text-xs text-slate-400">{organization?.email}</div>
        <button onClick={()=>{logout();navigate("/login");}} className={`${link} mt-4 w-full text-slate-300 hover:bg-slate-800`}><LogOut size={18}/>Sign out</button>
      </div>
    </aside>
    <main className="min-w-0 flex-1 p-5 md:p-9"><Outlet/></main>
  </div>;
}
