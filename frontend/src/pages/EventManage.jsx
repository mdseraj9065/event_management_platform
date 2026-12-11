// import { useEffect, useState } from "react";
// import { useParams, Link } from "react-router-dom";
// import api from "../services/api";
// import RegistrationFields from "../components/RegistrationFields";
// const input = "border rounded-lg p-2 w-full",
//   btn = "border rounded-lg px-3 py-2",
//   panel = "bg-white border rounded-xl p-5 space-y-4";
// const fieldTypes = {
//   text: "Short text",
//   textarea: "Long text",
//   email: "Email",
//   phone: "Phone",
//   number: "Number",
//   select: "Dropdown",
//   radio: "Radio",
//   checkbox: "Checkbox",
//   date: "Date",
// };
// const localDate = (v) =>
//   v
//     ? new Date(new Date(v).getTime() - new Date(v).getTimezoneOffset() * 60000)
//         .toISOString()
//         .slice(0, 16)
//     : "";

// // datetime-local has minute precision; round up so no past time is accepted.
// const getMinStart = () =>
//   localDate(new Date(Math.ceil(Date.now() / 60000) * 60000));
// const validDate = (value) =>
//   Boolean(value) && Number.isFinite(new Date(value).getTime());
// const getMinEndDate = (start, minimum = getMinStart()) => {
//   if (!validDate(start)) return minimum;
//   const afterStart = localDate(new Date(new Date(start).getTime() + 60000));
//   return afterStart > minimum ? afterStart : minimum;
// };
// function startError(value, savedStart, now = Date.now()) {
//   if (!value) return "Registration opening date is required.";
//   if (!validDate(value)) return "Enter a valid opening date and time.";
//   const isExistingStart = value === localDate(savedStart);
//   if (new Date(value).getTime() < now && !isExistingStart)
//     return "Opening date and time cannot be in the past.";
//   return "";
// }
// function endError(value, start, now = Date.now()) {
//   if (!value) return "Registration closing date is required.";
//   if (!validDate(value)) return "Enter a valid closing date and time.";
//   if (new Date(value).getTime() < now)
//     return "Closing date and time cannot be in the past.";
//   if (!validDate(start)) return "Select a valid opening date first.";
//   if (new Date(value).getTime() <= new Date(start).getTime())
//     return "Closing time must be after the opening time.";
//   return "";
// }

// const safeCsv = (v) =>
//   '"' +
//   String(v ?? "")
//     .replace(/^[\s]*[=+@\-]/, "'$&")
//     .replace(/"/g, '""') +
//   '"';
// export default function EventManage() {
//   const { id } = useParams();
//   const [data, setData] = useState(null),
//     [fields, setFields] = useState([]),
//     [tickets, setTickets] = useState([]),
//     [limit, setLimit] = useState(100),
//     [start, setStart] = useState(""),
//     [end, setEnd] = useState(""),
//     [error, setError] = useState(""),
//     [message, setMessage] = useState(""),
//     [busy, setBusy] = useState(false),
//     [tab, setTab] = useState("form"),
//     [preview, setPreview] = useState({}),
//     [search, setSearch] = useState(""),
//     [category, setCategory] = useState(""),
//     [from, setFrom] = useState(""),
//     [to, setTo] = useState("");
//   const [minStart, setMinStart] = useState(getMinStart);
//   const [dateTouched, setDateTouched] = useState({ start: false, end: false });
//   useEffect(() => {
//     const timer = setInterval(() => setMinStart(getMinStart()), 1000);
//     return () => clearInterval(timer);
//   }, []);
//   const savedStart = data?.event?.registrationStart;
//   const openingError = startError(start, savedStart);
//   const closingError = endError(end, start);
//   const dateErrors = {
//     start: dateTouched.start ? openingError : "",
//     end: dateTouched.end ? closingError : "",
//   };
//   async function load() {
//     const { data: d } = await api.get(`/events/${id}/participants`);
//     setData(d);
//     setFields(d.event.formFields || []);
//     setTickets(d.event.tickets || []);
//     setLimit(
//       d.event.maxRegistrations ??
//         d.event.tickets.reduce((n, t) => n + t.quantity, 0),
//     );
//     setStart(localDate(d.event.registrationStart));
//     setEnd(localDate(d.event.registrationEnd));
//     setDateTouched({ start: false, end: false });
//   }
//   useEffect(() => {
//     load().catch((e) =>
//       setError(e.response?.data?.message || "Unable to load event"),
//     );
//   }, [id]);
//   async function act(fn) {
//     setBusy(true);
//     setError("");
//     setMessage("");
//     try {
//       await fn();
//       await load();
//       setMessage("Saved successfully");
//     } catch (e) {
//       setError(e.response?.data?.message || e.message || "Request failed");
//     } finally {
//       setBusy(false);
//     }
//   }
//   function field(i, patch) {
//     setFields((a) => a.map((f, j) => (i === j ? { ...f, ...patch } : f)));
//   }
//   function ticket(i, patch) {
//     setTickets((a) => a.map((t, j) => (i === j ? { ...t, ...patch } : t)));
//   }

//   function handleStartDate(value) {
//     setStart(value);
//     setMessage("");
//     setDateTouched((prev) => ({ ...prev, start: true }));
//     if (end && (!validDate(value) || new Date(end) <= new Date(value))) {
//       setEnd("");
//       setDateTouched((prev) => ({ ...prev, end: true }));
//     }
//   }

//   function handleEndDate(value) {
//     setEnd(value);
//     setMessage("");
//     setDateTouched((prev) => ({ ...prev, end: true }));
//   }

//   function validateDates() {
//     setDateTouched({ start: true, end: true });
//     const now = Date.now();
//     return !startError(start, savedStart, now) && !endError(end, start, now);
//   }

//   if (!data) return <p className="p-6">{error || "Loading event…"}</p>;
//   const { event, registrations } = data;
//   const remaining = Math.max(
//     0,
//     Math.min(
//       event.maxRegistrations == null
//         ? Infinity
//         : event.maxRegistrations - registrations.length,
//       event.tickets.reduce((n, t) => n + t.quantity - t.registered, 0),
//     ),
//   );
//   const rows = registrations.filter((r) => {
//     const vals = Object.values(r.participant || {})
//       .join(" ")
//       .toLowerCase();
//     const date = new Date(r.createdAt);
//     return (
//       vals.includes(search.toLowerCase()) &&
//       (!category || r.ticket === category) &&
//       (!from || date >= new Date(from + "T00:00:00")) &&
//       (!to || date <= new Date(to + "T23:59:59.999"))
//     );
//   });
//   const ticketName = (r) =>
//     event.tickets.find((t) => t._id === r.ticket)?.name || "Removed category";
//   function csv() {
//     const keys = [
//       ...new Set(rows.flatMap((r) => Object.keys(r.participant || {}))),
//     ];
//     const lines = [
//       ["Registration ID", "Ticket", "Date", ...keys],
//       ...rows.map((r) => [
//         r.registrationId,
//         ticketName(r),
//         r.createdAt,
//         ...keys.map((k) =>
//           Array.isArray(r.participant[k])
//             ? r.participant[k].join("; ")
//             : r.participant[k],
//         ),
//       ]),
//     ];
//     const url = URL.createObjectURL(
//       new Blob(
//         ["\ufeff" + lines.map((l) => l.map(safeCsv).join(",")).join("\r\n")],
//         { type: "text/csv;charset=utf-8" },
//       ),
//     );
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = "participants.csv";
//     a.click();
//     URL.revokeObjectURL(url);
//   }
//   return (
//     <div className="max-w-6xl mx-auto space-y-5">
//       <Link to="/events" className="text-indigo-600">
//         ← Events
//       </Link>
//       <h1 className="text-3xl font-bold">{event.name}</h1>
//       <div className="flex flex-wrap gap-2">
//         <Link
//           className={`${btn} hover:bg-indigo-600 hover:text-white`}
//           to={`/events/${id}/edit`}
//         >
//           Edit details
//         </Link>
//         <Link
//           className={`${btn} hover:bg-indigo-600 hover:text-white`}
//           to={`/events/${id}/builder`}
//         >
//           Landing page builder
//         </Link>
//         {["published", "draft", "closed", "cancelled"].map((status) => (
//           <button
//             key={status}
//             disabled={busy}
//             className={`${btn} hover:bg-indigo-600 hover:text-white`}
//             onClick={() => act(() => api.patch(`/events/${id}`, { status }))}
//           >
//             {
//               {
//                 published: "Publish / reopen",
//                 draft: "Unpublish",
//                 closed: "Close registration",
//                 cancelled: "Cancel event",
//               }[status]
//             }
//           </button>
//         ))}
//         {["published", "closed"].includes(event.status) && (
//           <a
//             className={`${btn} hover:bg-indigo-600 hover:text-white`}
//             href={`/event/${event.slug}`}
//             target="_blank"
//             rel="noreferrer"
//           >
//             Public page
//           </a>
//         )}
//       </div>
//       <p>Status: {event.status}</p>
//       <div className="grid sm:grid-cols-3 gap-3">
//         {[
//           ["Registrations", registrations.length],
//           ["Seats remaining", remaining],
//           ["Categories", event.tickets.length],
//         ].map(([k, v]) => (
//           <div key={k} className={panel}>
//             {k}
//             <strong className="block text-3xl">{v}</strong>
//           </div>
//         ))}
//       </div>
//       <div className="flex flex-wrap gap-2">
//         {[
//           ["form", "1. Registration form"],
//           ["tickets", "2. Tickets & capacity"],
//           ["participants", "3. Participants"],
//         ].map(([k, v]) => (
//           <button
//             key={k}
//             className={btn + (tab === k ? " bg-indigo-600 text-white" : "")}
//             onClick={() => setTab(k)}
//           >
//             {v}
//           </button>
//         ))}
//       </div>
//       {error && (
//         <p role="alert" className="text-red-700">
//           {error}
//         </p>
//       )}
//       {message && <p className="text-green-700">{message}</p>}
//       {tab === "form" && (
//         <section className={panel}>
//           <h2 className="text-xl font-bold">Dynamic registration form</h2>
//           <p>
//             Keep one required email field for confirmation emails. Field keys
//             identify stored answers.
//           </p>
//           {fields.map((f, i) => (
//             <div key={i} className="border rounded p-4 space-y-2">
//               <div className="grid sm:grid-cols-3 gap-2">
//                 <label>
//                   Label
//                   <input
//                     className={input}
//                     value={f.label}
//                     onChange={(e) => field(i, { label: e.target.value })}
//                   />
//                 </label>
//                 <label>
//                   Field key
//                   <input
//                     className={input}
//                     value={f.name}
//                     onChange={(e) => field(i, { name: e.target.value })}
//                   />
//                 </label>
//                 <label>
//                   Type
//                   <select
//                     className={input}
//                     value={f.type}
//                     onChange={(e) =>
//                       field(i, {
//                         type: e.target.value,
//                         options: [],
//                         min: undefined,
//                         max: undefined,
//                         minLength: undefined,
//                         maxLength: undefined,
//                       })
//                     }
//                   >
//                     {Object.entries(fieldTypes).map(([k, v]) => (
//                       <option key={k} value={k}>
//                         {v}
//                       </option>
//                     ))}
//                   </select>
//                 </label>
//               </div>
//               <label className="flex gap-2">
//                 <input
//                   type="checkbox"
//                   checked={f.required}
//                   onChange={(e) => field(i, { required: e.target.checked })}
//                 />{" "}
//                 Required
//               </label>
//               {["radio", "checkbox", "select"].includes(f.type) && (
//                 <label>
//                   Options (one per line)
//                   <textarea
//                     className={input}
//                     value={(f.options || []).join("\n")}
//                     onChange={(e) =>
//                       field(i, { options: e.target.value.split("\n") })
//                     }
//                   />
//                 </label>
//               )}
//               {(f.type === "number"
//                 ? ["min", "max"]
//                 : ["text", "textarea", "email", "phone"].includes(f.type)
//                   ? ["minLength", "maxLength"]
//                   : []
//               ).map((k) => (
//                 <label key={k} className="inline-block mr-3">
//                   {k}
//                   <input
//                     className={input}
//                     type="number"
//                     value={f[k] ?? ""}
//                     onChange={(e) => field(i, { [k]: e.target.value })}
//                   />
//                 </label>
//               ))}
//               <button
//                 className={btn}
//                 onClick={() => setFields((a) => a.filter((_, j) => i !== j))}
//               >
//                 Remove field
//               </button>
//             </div>
//           ))}
//           <div className="flex gap-2 flex-wrap">
//             <button
//               className={`${btn} bg-indigo-600 text-white hover:bg-indigo-700`}
//               onClick={() =>
//                 setFields((a) => [
//                   ...a,
//                   {
//                     label: "New field",
//                     name:
//                       "field_" +
//                       Date.now().toString(36) +
//                       Math.random().toString(36).slice(2, 8),
//                     type: "text",
//                     required: false,
//                     options: [],
//                   },
//                 ])
//               }
//             >
//               + Add field
//             </button>
//             <button
//               className={`${btn} bg-indigo-600 text-white hover:bg-indigo-700`}
//               disabled={busy}
//               onClick={() =>
//                 act(() =>
//                   api.put(`/events/${id}/form-fields`, {
//                     fields: fields.map((f) => ({
//                       ...f,
//                       options: f.options?.map((o) => o.trim()).filter(Boolean),
//                     })),
//                   }),
//                 )
//               }
//             >
//               Save form
//             </button>
//           </div>
//           <h3 className="font-bold">Preview</h3>
//           <RegistrationFields
//             fields={fields.filter((f) => f.name && f.label)}
//             answers={preview}
//             onChange={(k, v) => setPreview((a) => ({ ...a, [k]: v }))}
//           />
//         </section>
//       )}
//       {tab === "tickets" && (
//         <section className={panel}>
//           <h2 className="text-xl font-bold">Ticket categories</h2>
//           {tickets.map((t, i) => (
//             <div
//               key={i}
//               className="grid gap-3 sm:grid-cols-3 border p-3 rounded"
//             >
//               <label>
//                 Name
//                 <input
//                   className={input}
//                   value={t.name}
//                   onChange={(e) => ticket(i, { name: e.target.value })}
//                 />
//               </label>
//               <label>
//                 Quantity
//                 <input
//                   type="number"
//                   min="1"
//                   className={input}
//                   value={t.quantity}
//                   onChange={(e) => ticket(i, { quantity: e.target.value })}
//                 />
//               </label>
//               <label>
//                 Description
//                 <input
//                   className={input}
//                   value={t.description || ""}
//                   onChange={(e) => ticket(i, { description: e.target.value })}
//                 />
//               </label>
//               <p>{t.registered || 0} registered</p>
//               <button
//                 disabled={!!t.registered}
//                 className={btn}
//                 onClick={() => setTickets((a) => a.filter((_, j) => i !== j))}
//               >
//                 Remove category
//               </button>
//             </div>
//           ))}
//           <button
//             className={btn}
//             onClick={() =>
//               setTickets((a) => [
//                 ...a,
//                 { name: "New category", quantity: 50, description: "" },
//               ])
//             }
//           >
//             + Category
//           </button>
//           <div className="grid sm:grid-cols-3 gap-3">
//             <label>
//               Event capacity
//               <input
//                 type="number"
//                 min="1"
//                 className={input}
//                 value={limit}
//                 onChange={(e) => setLimit(e.target.value)}
//               />
//             </label>
//             <div>
//               <label htmlFor="registrationStart" className="block font-medium">
//                 Registration opens <span className="text-red-500">*</span>
//               </label>
//               <input
//                 id="registrationStart"
//                 type="datetime-local"
//                 className={`${input} mt-1 outline-none ${dateErrors.start ? "border-red-500 bg-red-50 focus:ring-1 focus:ring-red-500" : "border-gray-300 focus:border-indigo-600"}`}
//                 value={start}
//                 min={
//                   start && start === localDate(savedStart) && start < minStart
//                     ? start
//                     : minStart
//                 }
//                 onChange={(e) => handleStartDate(e.target.value)}
//                 onBlur={() =>
//                   setDateTouched((prev) => ({ ...prev, start: true }))
//                 }
//                 aria-invalid={!!dateErrors.start}
//                 aria-describedby="start-error"
//                 required
//               />
//               <p
//                 id="start-error"
//                 role={dateErrors.start ? "alert" : undefined}
//                 className={`mt-1 ${dateErrors.start ? "text-sm text-red-600" : "text-xs text-gray-500"}`}
//               >
//                 {dateErrors.start ||
//                   "Select the current or a future date and time."}
//               </p>
//             </div>
//             <div>
//               <label htmlFor="registrationEnd" className="block font-medium">
//                 Registration closes <span className="text-red-500">*</span>
//               </label>
//               <input
//                 id="registrationEnd"
//                 type="datetime-local"
//                 className={`${input} mt-1 outline-none disabled:bg-gray-100 disabled:cursor-not-allowed ${dateErrors.end ? "border-red-500 bg-red-50 focus:ring-1 focus:ring-red-500" : "border-gray-300 focus:border-indigo-600"}`}
//                 value={end}
//                 min={getMinEndDate(start, minStart)}
//                 onChange={(e) => handleEndDate(e.target.value)}
//                 onBlur={() =>
//                   setDateTouched((prev) => ({ ...prev, end: true }))
//                 }
//                 disabled={!!openingError}
//                 aria-invalid={!!dateErrors.end}
//                 aria-describedby="end-error"
//                 required
//               />
//               <p
//                 id="end-error"
//                 role={dateErrors.end ? "alert" : undefined}
//                 className={`mt-1 ${dateErrors.end ? "text-sm text-red-600" : "text-xs text-gray-500"}`}
//               >
//                 {dateErrors.end ||
//                   (openingError
//                     ? "Select a valid opening time first."
//                     : "Must be after the registration opening time.")}
//               </p>
//             </div>
//           </div>
//           <button
//             type="button"
//             disabled={busy}
//             className={`${btn} bg-indigo-600 text-white
//             hover:bg-indigo-700 transition-colors
//             disabled:opacity-50 disabled:cursor-not-allowed`}
//             onClick={() => {
//               setMessage("");
//               setError("");
//               if (!validateDates()) return;

//               act(() =>
//                 api.put(`/events/${id}/tickets`, {
//                   tickets,
//                   maxRegistrations: limit,
//                   registrationStart:
//                     start === localDate(savedStart)
//                       ? new Date(savedStart).toISOString()
//                       : new Date(start).toISOString(),
//                   registrationEnd: new Date(end).toISOString(),
//                 }),
//               );
//             }}
//           >
//             {busy ? "Saving..." : "Save tickets"}
//           </button>
//         </section>
//       )}
//       {tab === "participants" && (
//         <section className={panel}>
//           <h2 className="text-xl font-bold">Participants</h2>
//           <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
//             <label>
//               Search
//               <input
//                 className={input}
//                 placeholder="Name, email, phone"
//                 value={search}
//                 onChange={(e) => setSearch(e.target.value)}
//               />
//             </label>
//             <label>
//               Ticket
//               <select
//                 className={input}
//                 value={category}
//                 onChange={(e) => setCategory(e.target.value)}
//               >
//                 <option value="">All</option>
//                 {event.tickets.map((t) => (
//                   <option value={t._id} key={t._id}>
//                     {t.name}
//                   </option>
//                 ))}
//               </select>
//             </label>
//             <label>
//               From
//               <input
//                 type="date"
//                 className={input}
//                 value={from}
//                 onChange={(e) => setFrom(e.target.value)}
//               />
//             </label>
//             <label>
//               To
//               <input
//                 type="date"
//                 className={input}
//                 value={to}
//                 onChange={(e) => setTo(e.target.value)}
//               />
//             </label>
//           </div>
//           <button className={btn} onClick={csv}>
//             Export filtered CSV
//           </button>
//           <p>{rows.length} participants</p>
//           {event.tickets.map((t) => (
//             <p key={t._id}>
//               {t.name}: {t.registered} registered / {t.quantity} seats
//             </p>
//           ))}
//           {rows.map((r) => (
//             <details className="border rounded p-3" key={r._id}>
//               <summary className="cursor-pointer break-all">
//                 {r.participant?.fullName || r.registrationId} · {ticketName(r)}{" "}
//                 · {new Date(r.createdAt).toLocaleDateString()}
//               </summary>
//               <dl className="mt-3 break-all">
//                 {Object.entries(r.participant || {}).map(([k, v]) => (
//                   <div key={k}>
//                     <dt className="font-medium">
//                       {fields.find((f) => f.name === k)?.label || k}
//                     </dt>
//                     <dd>{Array.isArray(v) ? v.join(", ") : String(v)}</dd>
//                   </div>
//                 ))}
//               </dl>
//             </details>
//           ))}
//           {!rows.length && <p>No matching participants.</p>}
//         </section>
//       )}
//     </div>
//   );
// }

import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import RegistrationFields from "../components/RegistrationFields";

const input = "border rounded-lg p-2 w-full";
const btn = "border rounded-lg px-3 py-2";
const panel = "bg-white border rounded-xl p-5 space-y-4";

const fieldTypes = {
  text: "Short text",
  textarea: "Long text",
  email: "Email",
  phone: "Phone",
  number: "Number",
  select: "Dropdown",
  radio: "Radio",
  checkbox: "Checkbox",
  date: "Date",
};

const localDate = (v) =>
  v
    ? new Date(new Date(v).getTime() - new Date(v).getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16)
    : "";

// datetime-local has minute precision; round up so no past time is accepted.
const getMinStart = () =>
  localDate(new Date(Math.ceil(Date.now() / 60000) * 60000));

const validDate = (value) =>
  Boolean(value) && Number.isFinite(new Date(value).getTime());

const getMinEndDate = (start, minimum = getMinStart()) => {
  if (!validDate(start)) return minimum;
  const afterStart = localDate(new Date(new Date(start).getTime() + 60000));
  return afterStart > minimum ? afterStart : minimum;
};

function startError(value, savedStart, now = Date.now()) {
  if (!value) return "Registration opening date is required.";
  if (!validDate(value)) return "Enter a valid opening date and time.";
  const isExistingStart = value === localDate(savedStart);
  if (new Date(value).getTime() < now && !isExistingStart)
    return "Opening date and time cannot be in the past.";
  return "";
}

function endError(value, start, now = Date.now()) {
  if (!value) return "Registration closing date is required.";
  if (!validDate(value)) return "Enter a valid closing date and time.";
  if (new Date(value).getTime() < now)
    return "Closing date and time cannot be in the past.";
  if (!validDate(start)) return "Select a valid opening date first.";
  if (new Date(value).getTime() <= new Date(start).getTime())
    return "Closing time must be after the opening time.";
  return "";
}

const safeCsv = (v) =>
  '"' +
  String(v ?? "")
    .replace(/^[\s]*[=+@\-]/, "'$&")
    .replace(/"/g, '""') +
  '"';

export default function EventManage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [fields, setFields] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [limit, setLimit] = useState(100);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("form");
  const [preview, setPreview] = useState({});
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [minStart, setMinStart] = useState(getMinStart);
  const [dateTouched, setDateTouched] = useState({ start: false, end: false });

  useEffect(() => {
    const timer = setInterval(() => setMinStart(getMinStart()), 1000);
    return () => clearInterval(timer);
  }, []);

  const savedStart = data?.event?.registrationStart;
  const openingError = startError(start, savedStart);
  const closingError = endError(end, start);
  const dateErrors = {
    start: dateTouched.start ? openingError : "",
    end: dateTouched.end ? closingError : "",
  };

  async function load() {
    const { data: d } = await api.get(`/events/${id}/participants`);
    setData(d);
    setFields(d.event.formFields || []);
    setTickets(d.event.tickets || []);
    setLimit(
      d.event.maxRegistrations ??
        d.event.tickets.reduce((n, t) => n + t.quantity, 0),
    );
    setStart(localDate(d.event.registrationStart));
    setEnd(localDate(d.event.registrationEnd));
    setDateTouched({ start: false, end: false });
  }

  useEffect(() => {
    load().catch((e) =>
      setError(e.response?.data?.message || "Unable to load event"),
    );
  }, [id]);

  async function act(fn) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await fn();
      await load();
      setMessage("Saved successfully");
    } catch (e) {
      setError(e.response?.data?.message || e.message || "Request failed");
    } finally {
      setBusy(false);
    }
  }

  function field(i, patch) {
    setFields((a) => a.map((f, j) => (i === j ? { ...f, ...patch } : f)));
  }

  function ticket(i, patch) {
    setTickets((a) => a.map((t, j) => (i === j ? { ...t, ...patch } : t)));
  }

  function handleStartDate(value) {
    setStart(value);
    setMessage("");
    setDateTouched((prev) => ({ ...prev, start: true }));
    if (end && (!validDate(value) || new Date(end) <= new Date(value))) {
      setEnd("");
      setDateTouched((prev) => ({ ...prev, end: true }));
    }
  }

  function handleEndDate(value) {
    setEnd(value);
    setMessage("");
    setDateTouched((prev) => ({ ...prev, end: true }));
  }

  function validateDates() {
    setDateTouched({ start: true, end: true });
    const now = Date.now();
    return !startError(start, savedStart, now) && !endError(end, start, now);
  }

  if (!data) return <p className="p-6">{error || "Loading event…"}</p>;
  const { event, registrations } = data;
  const remaining = Math.max(
    0,
    Math.min(
      event.maxRegistrations == null
        ? Infinity
        : event.maxRegistrations - registrations.length,
      event.tickets.reduce((n, t) => n + t.quantity - t.registered, 0),
    ),
  );

  const rows = registrations.filter((r) => {
    const vals = Object.values(r.participant || {})
      .join(" ")
      .toLowerCase();
    const date = new Date(r.createdAt);
    return (
      vals.includes(search.toLowerCase()) &&
      (!category || r.ticket === category) &&
      (!from || date >= new Date(from + "T00:00:00")) &&
      (!to || date <= new Date(to + "T23:59:59.999"))
    );
  });

  const ticketName = (r) =>
    event.tickets.find((t) => t._id === r.ticket)?.name || "Removed category";

  function csv() {
    const keys = [
      ...new Set(rows.flatMap((r) => Object.keys(r.participant || {}))),
    ];
    const lines = [
      ["Registration ID", "Ticket", "Date", ...keys],
      ...rows.map((r) => [
        r.registrationId,
        ticketName(r),
        r.createdAt,
        ...keys.map((k) =>
          Array.isArray(r.participant[k])
            ? r.participant[k].join("; ")
            : r.participant[k],
        ),
      ]),
    ];
    const url = URL.createObjectURL(
      new Blob(
        ["\ufeff" + lines.map((l) => l.map(safeCsv).join(",")).join("\r\n")],
        { type: "text/csv;charset=utf-8" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "participants.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <Link to="/events" className="text-indigo-600">
        ← Events
      </Link>
      <h1 className="text-3xl font-bold">{event.name}</h1>
      <div className="flex flex-wrap gap-2">
        <Link
          className={`${btn} hover:bg-indigo-600 hover:text-white`}
          to={`/events/${id}/edit`}
        >
          Edit details
        </Link>
        <Link
          className={`${btn} hover:bg-indigo-600 hover:text-white`}
          to={`/events/${id}/builder`}
        >
          Landing page builder
        </Link>
        {["published", "draft", "closed", "cancelled"].map((status) => (
          <button
            key={status}
            disabled={busy}
            className={`${btn} hover:bg-indigo-600 hover:text-white`}
            onClick={() => act(() => api.patch(`/events/${id}`, { status }))}
          >
            {
              {
                published: "Publish / reopen",
                draft: "Unpublish",
                closed: "Close registration",
                cancelled: "Cancel event",
              }[status]
            }
          </button>
        ))}
        {["published", "closed"].includes(event.status) && (
          <a
            className={`${btn} hover:bg-indigo-600 hover:text-white`}
            href={`/event/${event.slug}`}
            target="_blank"
            rel="noreferrer"
          >
            Public page
          </a>
        )}
      </div>
      <p>Status: {event.status}</p>
      <div className="grid sm:grid-cols-3 gap-3">
        {[
          ["Registrations", registrations.length],
          ["Seats remaining", remaining],
          ["Categories", event.tickets.length],
        ].map(([k, v]) => (
          <div key={k} className={panel}>
            {k}
            <strong className="block text-3xl">{v}</strong>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {[
          ["form", "1. Registration form"],
          ["tickets", "2. Tickets & capacity"],
          ["participants", "3. Participants"],
        ].map(([k, v]) => (
          <button
            key={k}
            className={btn + (tab === k ? " bg-indigo-600 text-white" : "")}
            onClick={() => setTab(k)}
          >
            {v}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      {message && <p className="text-green-700">{message}</p>}
      {tab === "form" && (
        <section className={panel}>
          <h2 className="text-xl font-bold">Dynamic registration form</h2>
          <p>
            Keep one required email field for confirmation emails. Field keys
            identify stored answers.
          </p>
          {fields.map((f, i) => (
            <div key={i} className="border rounded p-4 space-y-2">
              <div className="grid sm:grid-cols-3 gap-2">
                <label>
                  Label
                  <input
                    className={input}
                    value={f.label}
                    onChange={(e) => field(i, { label: e.target.value })}
                  />
                </label>
                <label>
                  Field key
                  <input
                    className={input}
                    value={f.name}
                    onChange={(e) => field(i, { name: e.target.value })}
                  />
                </label>
                <label>
                  Type
                  <select
                    className={input}
                    value={f.type}
                    onChange={(e) =>
                      field(i, {
                        type: e.target.value,
                        options: [],
                        min: undefined,
                        max: undefined,
                        minLength: undefined,
                        maxLength: undefined,
                      })
                    }
                  >
                    {Object.entries(fieldTypes).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="flex gap-2">
                <input
                  type="checkbox"
                  checked={f.required}
                  onChange={(e) => field(i, { required: e.target.checked })}
                />{" "}
                Required
              </label>
              {["radio", "checkbox", "select"].includes(f.type) && (
                <label>
                  Options (one per line)
                  <textarea
                    className={input}
                    value={(f.options || []).join("\n")}
                    onChange={(e) =>
                      field(i, { options: e.target.value.split("\n") })
                    }
                  />
                </label>
              )}
              {(f.type === "number"
                ? ["min", "max"]
                : ["text", "textarea", "email", "phone"].includes(f.type)
                  ? ["minLength", "maxLength"]
                  : []
              ).map((k) => (
                <label key={k} className="inline-block mr-3">
                  {k}
                  <input
                    className={input}
                    type="number"
                    value={f[k] ?? ""}
                    onChange={(e) => field(i, { [k]: e.target.value })}
                  />
                </label>
              ))}
              <button
                className={btn}
                onClick={() => setFields((a) => a.filter((_, j) => i !== j))}
              >
                Remove field
              </button>
            </div>
          ))}
          <div className="flex gap-2 flex-wrap">
            <button
              className={`${btn} bg-indigo-600 text-white hover:bg-indigo-700`}
              onClick={() =>
                setFields((a) => [
                  ...a,
                  {
                    label: "New field",
                    name:
                      "field_" +
                      Date.now().toString(36) +
                      Math.random().toString(36).slice(2, 8),
                    type: "text",
                    required: false,
                    options: [],
                  },
                ])
              }
            >
              + Add field
            </button>
            <button
              className={`${btn} bg-indigo-600 text-white hover:bg-indigo-700`}
              disabled={busy}
              onClick={() =>
                act(() =>
                  api.put(`/events/${id}/form-fields`, {
                    fields: fields.map((f) => ({
                      ...f,
                      options: f.options?.map((o) => o.trim()).filter(Boolean),
                    })),
                  }),
                )
              }
            >
              Save form
            </button>
          </div>
          <h3 className="font-bold">Preview</h3>
          <RegistrationFields
            fields={fields.filter((f) => f.name && f.label)}
            answers={preview}
            onChange={(k, v) => setPreview((a) => ({ ...a, [k]: v }))}
          />
        </section>
      )}
      {tab === "tickets" && (
        <section className={panel}>
          <h2 className="text-xl font-bold">Ticket categories</h2>
          {tickets.map((t, i) => (
            <div
              key={i}
              className="grid gap-3 sm:grid-cols-3 border p-3 rounded"
            >
              <label>
                Name
                <input
                  className={input}
                  value={t.name}
                  onChange={(e) => ticket(i, { name: e.target.value })}
                />
              </label>
              <label>
                Quantity
                <input
                  type="number"
                  min="1"
                  className={input}
                  value={t.quantity}
                  onChange={(e) => ticket(i, { quantity: e.target.value })}
                />
              </label>
              <label>
                Description
                <input
                  className={input}
                  value={t.description || ""}
                  onChange={(e) => ticket(i, { description: e.target.value })}
                />
              </label>
              <p>{t.registered || 0} registered</p>
              <button
                disabled={!!t.registered}
                className={btn}
                onClick={() => setTickets((a) => a.filter((_, j) => i !== j))}
              >
                Remove category
              </button>
            </div>
          ))}
          <button
            className={btn}
            onClick={() =>
              setTickets((a) => [
                ...a,
                { name: "New category", quantity: 50, description: "" },
              ])
            }
          >
            + Category
          </button>
          <div className="grid sm:grid-cols-3 gap-3">
            <label>
              Event capacity
              <input
                type="number"
                min="1"
                className={input}
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
              />
            </label>
            <div>
              <label htmlFor="registrationStart" className="block font-medium">
                Registration opens <span className="text-red-500">*</span>
              </label>
              <input
                id="registrationStart"
                type="datetime-local"
                className={`${input} mt-1 outline-none ${dateErrors.start ? "border-red-500 bg-red-50 focus:ring-1 focus:ring-red-500" : "border-gray-300 focus:border-indigo-600"}`}
                value={start}
                min={
                  start && start === localDate(savedStart) && start < minStart
                    ? start
                    : minStart
                }
                onChange={(e) => handleStartDate(e.target.value)}
                onBlur={() =>
                  setDateTouched((prev) => ({ ...prev, start: true }))
                }
                aria-invalid={!!dateErrors.start}
                aria-describedby="start-error"
                required
              />
              <p
                id="start-error"
                role={dateErrors.start ? "alert" : undefined}
                className={`mt-1 ${dateErrors.start ? "text-sm text-red-600" : "text-xs text-gray-500"}`}
              >
                {dateErrors.start ||
                  "Select the current or a future date and time."}
              </p>
            </div>
            <div>
              <label htmlFor="registrationEnd" className="block font-medium">
                Registration closes <span className="text-red-500">*</span>
              </label>
              <input
                id="registrationEnd"
                type="datetime-local"
                className={`${input} mt-1 outline-none disabled:bg-gray-100 disabled:cursor-not-allowed ${dateErrors.end ? "border-red-500 bg-red-50 focus:ring-1 focus:ring-red-500" : "border-gray-300 focus:border-indigo-600"}`}
                value={end}
                min={getMinEndDate(start, minStart)}
                onChange={(e) => handleEndDate(e.target.value)}
                onBlur={() =>
                  setDateTouched((prev) => ({ ...prev, end: true }))
                }
                disabled={!!openingError}
                aria-invalid={!!dateErrors.end}
                aria-describedby="end-error"
                required
              />
              <p
                id="end-error"
                role={dateErrors.end ? "alert" : undefined}
                className={`mt-1 ${dateErrors.end ? "text-sm text-red-600" : "text-xs text-gray-500"}`}
              >
                {dateErrors.end ||
                  (openingError
                    ? "Select a valid opening time first."
                    : "Must be after the registration opening time.")}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            className={`${btn} bg-indigo-600 text-white
            hover:bg-indigo-700 transition-colors
            disabled:opacity-50 disabled:cursor-not-allowed`}
            onClick={() => {
              setMessage("");
              setError("");
              if (!validateDates()) return;

              act(() =>
                api.put(`/events/${id}/tickets`, {
                  tickets,
                  maxRegistrations: limit,
                  registrationStart:
                    start === localDate(savedStart)
                      ? new Date(savedStart).toISOString()
                      : new Date(start).toISOString(),
                  registrationEnd: new Date(end).toISOString(),
                }),
              );
            }}
          >
            {busy ? "Saving..." : "Save tickets"}
          </button>
        </section>
      )}
      {tab === "participants" && (
        <section className={panel}>
          <h2 className="text-xl font-bold">Participants</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
            <label>
              Search
              <input
                className={input}
                placeholder="Name, email, phone"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <label>
              Ticket
              <select
                className={input}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All</option>
                {event.tickets.map((t) => (
                  <option value={t._id} key={t._id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              From
              <input
                type="date"
                className={input}
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </label>
            <label>
              To
              <input
                type="date"
                className={input}
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </label>
          </div>
          <button className={btn} onClick={csv}>
            Export filtered CSV
          </button>
          <p>{rows.length} participants</p>
          {event.tickets.map((t) => (
            <p key={t._id}>
              {t.name}: {t.registered} registered / {t.quantity} seats
            </p>
          ))}
          {rows.map((r) => (
            <details className="border rounded p-3" key={r._id}>
              <summary className="cursor-pointer break-all">
                {r.participant?.fullName || r.registrationId} · {ticketName(r)}{" "}
                · {new Date(r.createdAt).toLocaleDateString()}
              </summary>
              <dl className="mt-3 break-all">
                {Object.entries(r.participant || {}).map(([k, v]) => (
                  <div key={k}>
                    <dt className="font-medium">
                      {fields.find((f) => f.name === k)?.label || k}
                    </dt>
                    <dd>{Array.isArray(v) ? v.join(", ") : String(v)}</dd>
                  </div>
                ))}
              </dl>
            </details>
          ))}
          {!rows.length && <p>No matching participants.</p>}
        </section>
      )}
    </div>
  );
}

