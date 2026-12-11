import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import { LandingPreview } from "./LandingPageBuilder";
import { validateAnswers } from "../services/validateAnswers";
import RegistrationFields from "../components/RegistrationFields";

export default function PublicEvent() {
  const { slug } = useParams();

  const [event, setEvent] = useState(null);
  const [answers, setAnswers] = useState({});
  const [ticketId, setTicketId] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(Date.now());

  // Fetch latest event details
  const fetchEvent = useCallback(
    async (signal) => {
      try {
        const response = await api.get(`/events/public/${slug}`, { signal });

        if (signal?.aborted) return;

        setEvent(response.data);
        setLoadError("");
        setNow(Date.now());

        // Clear selected ticket if it is no longer available
        setTicketId((previousId) => {
          if (!previousId) return "";

          const selectedTicket = response.data.tickets?.find(
            (ticket) => ticket._id === previousId,
          );

          if (
            !selectedTicket ||
            selectedTicket.registered >= selectedTicket.quantity
          ) {
            return "";
          }

          return previousId;
        });
      } catch (err) {
        if (signal?.aborted || err.code === "ERR_CANCELED") {
          return;
        }

        setLoadError(
          err.response?.data?.message || "Unable to load event details.",
        );

        if (err.response?.status === 404 || err.response?.status === 403) {
          setEvent(null);
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [slug],
  );

  // Initial loading and automatic refresh
  useEffect(() => {
    const controller = new AbortController();

    let fetching = false;

    setEvent(null);
    setError("");
    setLoadError("");
    setAnswers({});
    setResult(null);
    setTicketId("");
    setLoading(true);

    async function refreshEvent() {
      if (fetching || controller.signal.aborted) return;

      fetching = true;

      try {
        await fetchEvent(controller.signal);
      } finally {
        fetching = false;
      }
    }

    // Load event immediately
    refreshEvent();

    // Refresh event and seat availability every 5 seconds
    const refreshInterval = setInterval(refreshEvent, 5000);

    // Update current time every second
    const clockInterval = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    // Refresh when visitor returns to the browser tab
    window.addEventListener("focus", refreshEvent);

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        refreshEvent();
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Cleanup
    return () => {
      controller.abort();

      clearInterval(refreshInterval);
      clearInterval(clockInterval);

      window.removeEventListener("focus", refreshEvent);

      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [slug, fetchEvent]);

  // Calculate latest seat availability
  const tickets = event?.tickets || [];

  const totalRegistered = tickets.reduce(
    (total, ticket) => total + Number(ticket.registered || 0),
    0,
  );

  const categoryRemaining = tickets.reduce(
    (total, ticket) =>
      total +
      Math.max(
        0,
        Number(ticket.quantity || 0) - Number(ticket.registered || 0),
      ),
    0,
  );

  const eventRemaining =
    event?.maxRegistrations == null
      ? Infinity
      : Math.max(0, Number(event.maxRegistrations) - totalRegistered);

  const remaining = Math.max(0, Math.min(eventRemaining, categoryRemaining));

  const registrationStart = event?.registrationStart
    ? new Date(event.registrationStart).getTime()
    : null;

  const registrationEnd = event?.registrationEnd
    ? new Date(event.registrationEnd).getTime()
    : null;

  // Determine why registration is unavailable
  let registrationMessage = "";

  if (event) {
    if (event.status === "cancelled") {
      registrationMessage = "This event has been cancelled.";
    } else if (event.status === "closed") {
      registrationMessage = "Registration has been closed by the organizer.";
    } else if (event.status !== "published") {
      registrationMessage = "This event is not currently published.";
    } else if (
      (registrationStart !== null && !Number.isFinite(registrationStart)) ||
      (registrationEnd !== null && !Number.isFinite(registrationEnd))
    ) {
      registrationMessage = "Registration schedule is invalid.";
    } else if (registrationStart !== null && now < registrationStart) {
      registrationMessage = `Registration opens on ${new Date(
        registrationStart,
      ).toLocaleString()}.`;
    } else if (registrationEnd !== null && now > registrationEnd) {
      registrationMessage = "Registration deadline has expired.";
    } else if (remaining <= 0) {
      registrationMessage =
        "All seats are currently booked. Please check again later.";
    }
  }

  // Registration is open only when all conditions are valid
  const open =
    !!event && !loadError && registrationMessage === "" && remaining > 0;

  // Submit participant registration
  async function submit(e) {
    e.preventDefault();

    if (busy) return;

    setError("");

    if (!open) {
      setError(registrationMessage || "Registration is currently unavailable.");
      return;
    }

    // Verify ticket selection
    if (!ticketId) {
      setError("Please select a ticket category.");
      return;
    }

    const selectedTicket = tickets.find((ticket) => ticket._id === ticketId);

    if (!selectedTicket) {
      setError("Selected ticket category is invalid.");
      return;
    }

    if (
      Number(selectedTicket.registered || 0) >=
      Number(selectedTicket.quantity || 0)
    ) {
      setError(
        "This ticket category is sold out. Please select another category.",
      );
      return;
    }

    // Check the deadline again using the actual current time
    if (registrationEnd !== null && Date.now() > registrationEnd) {
      setError("Registration deadline has expired.");
      return;
    }

    setBusy(true);

    try {
      // Validate dynamic registration fields
      validateAnswers(event.formFields || [], answers);

      const response = await api.post(`/events/public/${slug}/register`, {
        ticketId,
        answers,
      });

      setResult(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Registration failed. Please try again.",
      );

      // Get latest availability after failed registration
      await fetchEvent();
    } finally {
      setBusy(false);
    }
  }

  // Registration confirmation page
  if (result) {
    return (
      <main className="max-w-lg mx-auto my-16 bg-white rounded-2xl p-8 text-center shadow-lg">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600 text-3xl">
          ✓
        </div>

        <h1 className="text-3xl font-bold text-slate-900">
          Registration confirmed!
        </h1>

        <p className="mt-3 text-slate-600">
          {result.eventName} · {result.ticketName}
        </p>

        <div className="my-6 rounded-xl border border-indigo-200 bg-indigo-50 p-4">
          <p className="text-sm text-indigo-600 font-medium">
            Your Registration ID
          </p>

          <p className="break-all font-mono text-lg font-bold mt-2">
            {result.registrationId}
          </p>
        </div>

        <p className={result.emailSent ? "text-green-700" : "text-amber-700"}>
          {result.emailSent
            ? "Confirmation email sent successfully."
            : "Email not sent. Please keep this registration ID."}
        </p>

        <button
          type="button"
          className="bg-indigo-600 text-white rounded-lg px-5 py-3 mt-6 hover:bg-indigo-700 transition-colors print:hidden"
          onClick={() => window.print()}
        >
          Print confirmation
        </button>
      </main>
    );
  }

  // Loading state
  if (loading && !event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />

          <p className="text-slate-600">Loading event...</p>
        </div>
      </div>
    );
  }

  // Event unavailable
  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-bold">Event unavailable</h1>

          <p className="mt-3 text-red-600">{loadError || "Event not found."}</p>

          <button
            type="button"
            onClick={() => fetchEvent()}
            className="mt-5 rounded-lg bg-indigo-600 px-5 py-2 text-white hover:bg-indigo-700"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  // Public event page
  return (
    <>
      {/* Event landing page */}
      <LandingPreview page={event.landingPage} event={event} />

      {/* Registration section */}
      <section
        id="registration"
        className="max-w-2xl mx-auto p-6 bg-white rounded-2xl my-8 border border-slate-200 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-slate-900">
            Register for free
          </h2>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              open ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
            }`}
          >
            {open ? "Registration open" : "Registration unavailable"}
          </span>
        </div>

        {/* Seat availability */}
        <div className="grid grid-cols-2 gap-4 my-5">
          <div className="rounded-xl border bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Registered participants</p>

            <p className="text-2xl font-bold mt-1">{totalRegistered}</p>
          </div>

          <div className="rounded-xl border bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Seats remaining</p>

            <p
              className={`text-2xl font-bold mt-1 ${
                remaining > 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              {remaining}
            </p>
          </div>
        </div>

        {/* Registration schedule */}
        <div className="space-y-2 text-sm text-slate-600 mb-5">
          {registrationStart !== null && Number.isFinite(registrationStart) && (
            <p>
              <span className="font-semibold">Registration opens:</span>{" "}
              {new Date(registrationStart).toLocaleString()}
            </p>
          )}

          {registrationEnd !== null && Number.isFinite(registrationEnd) && (
            <p>
              <span className="font-semibold">Registration closes:</span>{" "}
              {new Date(registrationEnd).toLocaleString()}
            </p>
          )}
        </div>

        {/* Registration unavailable message */}
        {!open && registrationMessage && (
          <div
            role="status"
            className="my-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-800"
          >
            <h3 className="font-semibold">Registration unavailable</h3>

            <p className="text-sm mt-1">{registrationMessage}</p>

            {remaining === 0 &&
              event.status === "published" &&
              (registrationEnd === null || now <= registrationEnd) && (
                <p className="text-xs mt-3">
                  Seat availability is automatically refreshed every 5 seconds.
                </p>
              )}
          </div>
        )}

        {/* Event loading error */}
        {loadError && (
          <div
            role="alert"
            className="my-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {loadError}
          </div>
        )}

        {/* Registration submission error */}
        {error && (
          <div
            role="alert"
            className="my-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* Dynamic registration form */}
        {open && (
          <form onSubmit={submit} className="space-y-5 mt-6">
            {/* Ticket category */}
            <div>
              <label
                htmlFor="ticketCategory"
                className="block font-semibold text-sm mb-2"
              >
                Ticket category
                <span className="text-red-500"> *</span>
              </label>

              <select
                id="ticketCategory"
                required
                disabled={busy}
                className="block w-full border border-slate-300 rounded-lg p-3 outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                value={ticketId}
                onChange={(e) => {
                  setTicketId(e.target.value);
                  setError("");
                }}
              >
                <option value="">Select ticket</option>

                {tickets.map((ticket) => {
                  const available = Math.max(
                    0,
                    Math.min(
                      remaining,
                      Number(ticket.quantity || 0) -
                        Number(ticket.registered || 0),
                    ),
                  );

                  return (
                    <option
                      key={ticket._id}
                      value={ticket._id}
                      disabled={available <= 0}
                    >
                      {ticket.name} —{" "}
                      {available > 0 ? `${available} seats left` : "Sold out"}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Registration form fields */}
            <fieldset disabled={busy} className="space-y-4">
              <RegistrationFields
                fields={event.formFields || []}
                answers={answers}
                onChange={(key, value) =>
                  setAnswers((previous) => ({
                    ...previous,
                    [key]: value,
                  }))
                }
              />
            </fieldset>

            {/* Submit button */}
            <button
              type="submit"
              disabled={busy || !open}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl p-3 w-full font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {busy ? "Submitting..." : "Complete registration"}
            </button>

            <p className="text-xs text-center text-slate-500">
              Registration is completely free.
            </p>
          </form>
        )}

        {/* Live availability indicator */}
        <div className="flex items-center justify-center gap-2 mt-6 text-xs text-slate-500">
          <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          Seat availability refreshes automatically
        </div>
      </section>
    </>
  );
}
