import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Ticket,
  Users,
  Plus,
  ArrowUpRight,
  Clock,
  History,
} from "lucide-react";


import api from "../services/api";


// export default function Dashboard() {
//   const [data,setData]=useState(null); 
//   const [error,setError]=useState("");

//   useEffect(()=>{api.get("/events/dashboard").then(r=>setData(r.data)).catch(e=>setError(e.response?.data?.message||"Unable to load dashboard"));},[]);

//   const stats=[["Total events",data?.totalEvents??"—",CalendarDays],["Published events",data?.activeEvents??"—",Ticket],["Registrations",data?.totalRegistrations??"—",Users]];

//   return <div className="mx-auto max-w-6xl"><div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-sm font-medium text-indigo-600">YOUR WORKSPACE</p><h1 className="mt-1 text-3xl font-bold">Dashboard</h1><p className="mt-2 text-slate-500">Here's what's happening with your events.</p></div><Link to="/events/new" className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white"><Plus size={18}/>Create event</Link></div>
//     {error&&<p className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
//     <div className="mt-8 grid gap-4 sm:grid-cols-3">{stats.map(([label,value,Icon])=><div key={label} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"><div className="flex items-center justify-between"><span className="text-sm text-slate-500">{label}</span><span className="rounded-xl bg-indigo-50 p-3 text-indigo-600"><Icon size={20}/></span></div><div className="mt-4 text-3xl font-bold">{value}</div></div>)}</div>
//     <div className="mt-8 grid gap-6 lg:grid-cols-2"><section className="rounded-2xl border border-slate-100 bg-white p-6"><h2 className="font-bold">Upcoming events</h2><div className="mt-4 space-y-3">{data?.upcomingEvents?.length?data.upcomingEvents.map(e=><div key={e._id} className="flex items-center justify-between rounded-xl bg-slate-50 p-4"><div><p className="font-semibold">{e.name}</p><p className="text-sm text-slate-500">{e.date?new Date(e.date).toLocaleDateString():"Date not set"}</p></div><Link to="/events" className="text-indigo-600"><ArrowUpRight/></Link></div>):<p className="py-8 text-center text-sm text-slate-400">No upcoming events yet.</p>}</div></section>
//     <section className="rounded-2xl border border-slate-100 bg-white p-6"><h2 className="font-bold">Recent registrations</h2><div className="mt-4 space-y-3">{data?.recentRegistrations?.length?data.recentRegistrations.map(r=><div key={r._id} className="rounded-xl bg-slate-50 p-4"><p className="font-semibold">{r.participant?.get?.("fullName")||r.participant?.fullName||"Participant"}</p><p className="text-sm text-slate-500">{r.event?.name} · {new Date(r.createdAt).toLocaleDateString()}</p></div>):<p className="py-8 text-center text-sm text-slate-400">Registrations will appear here.</p>}</div></section></div>
//   </div>;
// }

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/events/dashboard")
      .then((res) => setData(res.data))
      .catch((err) => {
        setError(err.response?.data?.message || "Unable to load dashboard");
      });
  }, []);

  const stats = [
    ["Total events", data?.totalEvents ?? "—", CalendarDays],
    ["Published events", data?.activeEvents ?? "—", Ticket],
    ["Registrations", data?.totalRegistrations ?? "—", Users],
  ];

  // Reusable event list
  const EventList = ({ events, emptyMessage, past = false }) => (
    <div className="mt-4 space-y-3">
      {events?.length > 0 ? (
        events.map((event) => (
          <div
            key={event._id}
            className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-4"
          >
            <div className="min-w-0">
              <p className="truncate font-semibold">{event.name}</p>

              <p className="mt-1 text-sm text-slate-500">
                {event.date
                  ? new Date(event.date).toLocaleDateString()
                  : "Date not set"}
              </p>

              {event.status && (
                <span
                  className={`mt-2 inline-block rounded-full px-2 py-1 text-xs font-medium ${
                    event.status === "published"
                      ? "bg-green-100 text-green-700"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {event.status}
                </span>
              )}
            </div>

            <Link
              to="/events"
              className="shrink-0 rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
              title="View events"
            >
              <ArrowUpRight size={20} />
            </Link>
          </div>
        ))
      ) : (
        <p className="py-8 text-center text-sm text-slate-400">
          {emptyMessage}
        </p>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl">
      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-indigo-600">YOUR WORKSPACE</p>

          <h1 className="mt-1 text-3xl font-bold">Dashboard</h1>

          <p className="mt-2 text-slate-500">
            Here's what's happening with your events.
          </p>
        </div>

        <Link
          to="/events/new"
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create event
        </Link>
      </div>

      {/* Error */}

      {error && (
        <p className="mt-5 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>
      )}

      {/* Statistics */}

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map(([label, value, Icon]) => (
          <div
            key={label}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md
           transition-all duration-300 ease-out
           hover:-translate-y-2
           hover:border-slate-700
           hover:shadow-[0_12px_25px_rgba(0,0,0,0.18)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">{label}</span>

              <span className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Icon size={20} />
              </span>
            </div>

            <div className="mt-4 text-3xl font-bold">{value}</div>
          </div>
        ))}
      </div>

      {/* Event Records */}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Upcoming Events */}

        <section
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md
           transition-all duration-300 ease-out
           hover:-translate-y-2
           hover:border-slate-700
           hover:shadow-[0_12px_25px_rgba(0,0,0,0.18)]"
        >
          <div className="flex items-center gap-2">
            <Clock className="text-indigo-600" size={20} />

            <h2 className="font-bold">Upcoming Events</h2>

            <span className="ml-auto rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
              {data?.upcomingEvents?.length ?? 0}
            </span>
          </div>

          <EventList
            events={data?.upcomingEvents}
            emptyMessage="No upcoming events yet."
          />
        </section>

        {/* Past Events */}

        <section
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md
           transition-all duration-300 ease-out
           hover:-translate-y-2
           hover:border-slate-700
           hover:shadow-[0_12px_25px_rgba(0,0,0,0.18)]"
        >
          <div className="flex items-center gap-2">
            <History className="text-slate-500" size={20} />

            <h2 className="font-bold">Past Events</h2>

            <span className="ml-auto rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              {data?.pastEvents?.length ?? 0}
            </span>
          </div>

          <EventList
            events={data?.pastEvents}
            emptyMessage="No past events available."
            past={true}
          />
        </section>

        {/* Recent Registrations */}

        <section
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md
            transition-all duration-300 ease-out
            hover:-translate-y-2
            hover:border-slate-700
            hover:shadow-[0_12px_25px_rgba(0,0,0,0.18)]
            lg:col-span-2"
        >
          <div className="flex items-center gap-2">
            <Users className="text-indigo-600" size={20} />

            <h2 className="font-bold">Recent Registrations</h2>
          </div>

          <div className="mt-4 space-y-3">
            {data?.recentRegistrations?.length > 0 ? (
              data.recentRegistrations.map((registration) => (
                <div
                  key={registration._id}
                  className="rounded-xl bg-slate-50 p-4"
                >
                  <p className="font-semibold">
                    {registration.participant?.get?.("fullName") ||
                      registration.participant?.fullName ||
                      "Participant"}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {registration.event?.name}
                    {" · "}
                    {new Date(registration.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            ) : (
              <p className="py-8 text-center text-sm text-slate-400">
                No recent registrations.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
