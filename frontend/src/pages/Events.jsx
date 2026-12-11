import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, ExternalLink, Trash2 } from "lucide-react";
import api from "../services/api";

export default function Events() {
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");

  async function load() {
    try {
      const r = await api.get("/events");
      setEvents(r.data);
    } catch (e) {
      setError(e.response?.data?.message || "Could not load events");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(id) {
    if (!confirm("Delete this event and its registrations?")) {
      return;
    }

    try {
      await api.delete(`/events/${id}`);
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Delete failed");
    }
  }

  async function publish(event) {
    try {
      await api.patch(`/events/${event._id}`, {
        status: ["published", "closed"].includes(event.status)
          ? "draft"
          : "published",
      });

      load();
    } catch (e) {
      setError(e.response?.data?.message || "Update failed");
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">My events</h1>

          <p className="mt-2 text-slate-500">
            Create, publish and manage your events.
          </p>
        </div>

        <Link
          to="/events/new"
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white"
        >
          <Plus size={18} />
          New event
        </Link>
      </div>

      {error && (
        <p className="mt-5 rounded-xl bg-red-50 p-3 text-red-700">{error}</p>
      )}

      <div className="mt-7 overflow-hidden rounded-2xl border border-slate-100 bg-white">
        {events.length ? (
          events.map((e) => (
            <div
              key={e._id}
              className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5 last:border-0"
            >
              <div className="min-w-0">
                <h3 className="truncate font-bold">{e.name}</h3>

                <p className="mt-1 text-sm text-slate-500">
                  {e.category || "Event"} ·{" "}
                  {e.date
                    ? new Date(e.date).toLocaleDateString()
                    : "Date not set"}{" "}
                  · {e.tickets?.reduce((n, t) => n + t.registered, 0) || 0}{" "}
                  registrations
                </p>

                <p className="mt-2 text-xs text-slate-400">/event/{e.slug}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    e.status === "published"
                      ? "bg-green-50 text-green-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {e.status}
                </span>

                <Link
                  to={`/events/${e._id}/manage`}
                  className="rounded-lg border px-3 py-2 text-sm"
                >
                  Manage event
                </Link>

                {/* build landing page for the event */}

                {/* 
                <Link
                  to={`/events/${e._id}/builder`}
                  className="rounded-lg border border-indigo-200 px-3 py-2 text-sm font-medium text-indigo-600 hover:border-indigo-800 hover:bg-indigo-50"
                >
                  Build Landing Page
                </Link> 
                */}

                <button
                  onClick={() => publish(e)}
                  className="rounded-lg border px-3 py-2 text-sm"
                >
                  {["published", "closed"].includes(e.status)
                    ? "Unpublish"
                    : "Publish"}
                </button>

                {["published", "closed"].includes(e.status) && (
                  <a
                    target="_blank"
                    rel="noreferrer"
                    href={`${window.location.origin}/event/${e.slug}`}
                    className="rounded-lg border p-2 text-indigo-600"
                  >
                    <ExternalLink size={17} />
                  </a>
                )}

                <button
                  onClick={() => remove(e._id)}
                  className="rounded-lg border p-2 text-red-600"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="p-12 text-center">
            <p className="font-semibold">No events yet</p>

            <p className="mt-1 text-sm text-slate-500">
              Create your first event to get started.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
