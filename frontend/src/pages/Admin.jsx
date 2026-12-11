import { useState } from "react";
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5001/api",
});

// Common button styling
const btn =
  "border border-indigo-600 rounded-lg px-4 py-2 " +
  "font-medium cursor-pointer " +
  "shadow-lg shadow-indigo/30 " +
  "hover:shadow-sm hover:shadow-indigo/10 " +
  "hover:bg-indigo-600 hover:text-white " +
  "hover:translate-y-0.5 " +
  "active:shadow-none " +
  "transition-all duration-300 ease-in-out " +
  "focus-visible:outline-none focus-visible:ring-2 " +
  "focus-visible:ring-indigo-500 focus-visible:ring-offset-2 " +
  "disabled:opacity-50 disabled:cursor-not-allowed " +
  "disabled:hover:translate-y-0";


export default function Admin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Authorization headers
  const opts = (t) => ({
    headers: {
      Authorization: `Bearer ${t}`,
    },
  });

  // Handle API requests
  async function run(fn) {
    setBusy(true);
    setError("");

    try {
      await fn();
    } catch (e) {
      setError(e.response?.data?.message || "Request failed");
    } finally {
      setBusy(false);
    }
  }

  // Load admin dashboard
  async function load(t) {
    const response = await api.get("/admin", opts(t));
    setData(response.data);
  }

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-5">
      {/* Page heading */}
      <h1 className="text-3xl font-bold">Platform administration</h1>

      {/* Error message */}
      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {!data ? (
        /* Admin login form */
        <form
          className="bg-white rounded-xl p-6 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();

            run(async () => {
              const { data: r } = await api.post("/admin/login", {
                email,
                password,
              });

              await load(r.token);
              setToken(r.token);
              setPassword("");
            });
          }}
        >
          {/* Admin email */}
          <label className="block">
            Admin email
            <input
              required
              type="email"
              className="block border rounded-lg p-2 mt-1 w-full outline-none focus:border-indigo-600"
              value={email}
              placeholder="Enter admin email"
              autoComplete="username"
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          {/* Admin password */}
          <label className="block">
            Password
            <input
              required
              type="password"
              className="block border rounded-lg p-2 mt-1 w-full outline-none focus:border-indigo-600"
              value={password}
              placeholder="Enter password"
              autoComplete="current-password"
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {/* Sign in button */}
          <button
            type="submit"
            disabled={busy}
            className={`${btn} bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700`}
          >
            {busy ? "Signing in..." : "Sign in"}
          </button>
        </form>
      ) : (
        <>
          {/* Logout button */}
          <button
            type="button"
            disabled={busy}
            className={btn}
            onClick={() => {
              setToken("");
              setData(null);
              setEmail("");
              setPassword("");
              setError("");
            }}
          >
            Logout
          </button>

          {/* Total registrations */}
          <p>Total registrations: {data.totalRegistrations}</p>

          {/* Organizations */}
          <h2 className="font-bold text-xl">Organizations</h2>

          {!data.organizations.length && (
            <p className="text-slate-500">No organizations found.</p>
          )}

          {data.organizations.map((o) => (
            <div
              key={o._id}
              className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-lg"
            >
              <span>
                {o.name} · {o.email}
              </span>

              {/* Activate / Deactivate button */}
              <button
                type="button"
                disabled={busy}
                className={btn}
                onClick={() =>
                  run(async () => {
                    await api.patch(
                      `/admin/organizations/${o._id}`,
                      {
                        isActive: !o.isActive,
                      },
                      opts(token),
                    );

                    await load(token);
                  })
                }
              >
                {o.isActive ? "Deactivate" : "Activate"}
              </button>
            </div>
          ))}

          {/* Events */}
          <h2 className="font-bold text-xl">Events</h2>

          {!data.events.length && (
            <p className="text-slate-500">No events found.</p>
          )}

          {data.events.map((e) => (
            <div
              key={e._id}
              className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-lg"
            >
              <span>
                {e.name} · {e.organization?.name || "Unknown organization"} ·{" "}
                {e.status}
              </span>

              {/* Take down button */}
              <button
                type="button"
                disabled={busy}
                className={btn}
                onClick={() => {
                  if (window.confirm("Take down this event?")) {
                    run(async () => {
                      await api.patch(
                        `/admin/events/${e._id}/takedown`,
                        {},
                        opts(token),
                      );

                      await load(token);
                    });
                  }
                }}
              >
                Take down
              </button>
            </div>
          ))}
        </>
      )}
    </main>
  );
}
