import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

// export default function EventForm() {
//   const navigate = useNavigate();
//   const [form, setForm] = useState({ name:"", description:"", category:"Conference", date:"", startTime:"", endTime:"", venue:"", mode:"offline", organizerName:"", contactEmail:"" });
//   const [error,setError] = useState(""); const [loading,setLoading] = useState(false);

//   const change = e => setForm({...form,[e.target.name]:e.target.value});

//   async function submit(e) {
//     e.preventDefault(); setError(""); setLoading(true);
//     try { await api.post("/events",form); navigate("/events"); }
//     catch(err) { setError(err.response?.data?.message || "Could not create event"); }
//     finally { setLoading(false); }
//   }

//   const input="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 outline-none focus:border-indigo-500";

//   return <div className="mx-auto max-w-3xl">
//     <button onClick={()=>navigate(-1)} className="mb-5 text-sm text-indigo-600">← Back</button>
//     <h1 className="text-3xl font-bold">Create an event</h1><p className="mb-7 mt-2 text-slate-500">Start with the essential details. You can customize the event page after creation.</p>
    
//     <form onSubmit={submit} className="space-y-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
//       {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
//       <div><label className="text-sm font-semibold">Event name *</label><input required name="name" value={form.name} onChange={change} className={input} placeholder="e.g. Product Summit 2027"/></div>
//       <div><label className="text-sm font-semibold">Description</label><textarea name="description" value={form.description} onChange={change} className={input} rows="3" placeholder="What is this event about?"/></div>
//       <div className="grid gap-4 sm:grid-cols-2">
//         <div><label className="text-sm font-semibold">Category</label><select name="category" value={form.category} onChange={change} className={input}>{["Conference","Workshop","Meetup","Webinar","Festival","Other"].map(x=><option key={x}>{x}</option>)}</select></div>
//         <div><label className="text-sm font-semibold">Format</label><select name="mode" value={form.mode} onChange={change} className={input}><option value="offline">Offline</option><option value="online">Online</option></select></div>
//         <div><label className="text-sm font-semibold">Date</label><input type="date" name="date" value={form.date} onChange={change} className={input}/></div>
//         <div><label className="text-sm font-semibold">Venue / meeting location</label><input name="venue" value={form.venue} onChange={change} className={input}/></div>
//         <div><label className="text-sm font-semibold">Start time</label><input type="time" name="startTime" value={form.startTime} onChange={change} className={input}/></div>
//         <div><label className="text-sm font-semibold">End time</label><input type="time" name="endTime" value={form.endTime} onChange={change} className={input}/></div>
//         <div><label className="text-sm font-semibold">Organizer name</label><input name="organizerName" value={form.organizerName} onChange={change} className={input}/></div>
//         <div><label className="text-sm font-semibold">Contact email</label><input type="email" name="contactEmail" value={form.contactEmail} onChange={change} className={input}/></div>
//       </div>
//       <button disabled={loading} className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">{loading?"Creating...":"Create event"}</button>
//     </form>
//   </div>;
// }

export default function EventForm() {
  const navigate = useNavigate();
  const {id}=useParams();

  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "Conference",
    date: "",
    startTime: "",
    endTime: "",
    venue: "",
    mode: "offline",
    organizerName: "",
    contactEmail: "",
    videoUrl: "",
  });

  const [logo, setLogo] = useState(null);
  const [banner, setBanner] = useState(null);

  const [logoPreview, setLogoPreview] = useState("");
  const [bannerPreview, setBannerPreview] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  useEffect(()=>{if(id)api.get(`/events/${id}`).then(({data})=>{setForm(f=>Object.fromEntries(Object.keys(f).map(k=>[k,k==="date"?data.date?.slice(0,10)||"":data[k]??f[k]])));setLogoPreview(data.logo?.url||"");setBannerPreview(data.banner?.url||"");}).catch(e=>setError(e.response?.data?.message||"Cannot load event"));},[id]);

  function handleImage(e, type) {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    setError("");

    const preview = URL.createObjectURL(file);

    if (type === "logo") {
      setLogo(file);
      setLogoPreview(preview);
    } else {
      setBanner(file);
      setBannerPreview(preview);
    }
  }

  function removeImage(type) {
    if (type === "logo") {
      setLogo(null);
      setLogoPreview("");
    } else {
      setBanner(null);
      setBannerPreview("");
    }
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = new FormData();



      Object.entries(form).forEach(([key, value]) => {
        data.append(key, value);
      });

      if (logo) data.append("logo", logo);
      if (banner) data.append("banner", banner);

      if(id) await api.patch(`/events/${id}`,data); else await api.post("/events", data);

      navigate("/events");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create event");
    } finally {
      setLoading(false);
    }
  }

  const input =
    "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 outline-none focus:border-indigo-500";

  return (
    <div className="mx-auto max-w-3xl">
      <button
        onClick={() => navigate(-1)}
        className="mb-5 text-sm text-indigo-600"
      >
        ← Back
      </button>

      <h1 className="text-3xl font-bold">{id?"Edit event":"Create an event"}</h1>

      <p className="mb-7 mt-2 text-slate-500">
        Start with the essential details. You can customize the event page after
        creation.
      </p>

      <form
        onSubmit={submit}
        className="space-y-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
      >
        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {/* Event Logo */}
        <div>
          <label className="text-sm font-semibold">Event Logo</label>

          <p className="mb-2 text-xs text-slate-500">
            Recommended: square image, maximum 5MB.
          </p>

          {logoPreview && (
            <div className="mb-3">
              <img
                src={logoPreview}
                alt="Event logo preview"
                className="h-28 w-28 rounded-xl border object-cover"
              />

              <button
                type="button"
                onClick={() => removeImage("logo")}
                className="mt-2 block text-sm text-red-600"
              >
                Remove logo
              </button>
            </div>
          )}

          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => handleImage(e, "logo")}
            className="block w-full text-sm text-slate-500 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:font-semibold file:text-indigo-700"
          />
        </div>

        {/* Event Banner */}
        <div>
          <label className="text-sm font-semibold">Event Banner</label>

          <p className="mb-2 text-xs text-slate-500">
            Recommended: landscape image, maximum 5MB.
          </p>

          {bannerPreview && (
            <div className="mb-3">
              <img
                src={bannerPreview}
                alt="Event banner preview"
                className="h-48 w-full rounded-xl border object-cover"
              />

              <button
                type="button"
                onClick={() => removeImage("banner")}
                className="mt-2 block text-sm text-red-600"
              >
                Remove banner
              </button>
            </div>
          )}

          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => handleImage(e, "banner")}
            className="block w-full text-sm text-slate-500 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:font-semibold file:text-indigo-700"
          />
        </div>

        <div>
          <label className="text-sm font-semibold">Event name *</label>
          <input
            required
            name="name"
            value={form.name}
            onChange={change}
            className={input}
            placeholder="e.g. Product Summit 2027"
          />
        </div>

        <div>
          <label className="text-sm font-semibold">Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={change}
            className={input}
            rows="3"
            placeholder="What is this event about?"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-semibold">Category</label>
            <select
              name="category"
              value={form.category}
              onChange={change}
              className={input}
            >
              {[
                "Conference",
                "Workshop",
                "Meetup",
                "Webinar",
                "Festival",
                "Other",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-semibold">Format</label>
            <select
              name="mode"
              value={form.mode}
              onChange={change}
              className={input}
            >
              <option value="offline">Offline</option>
              <option value="online">Online</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-semibold">Date</label>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={change}
              className={input}
            />
          </div>

          <div>
            <label className="text-sm font-semibold">
              Venue / meeting location
            </label>
            <input
              name="venue"
              value={form.venue}
              onChange={change}
              className={input}
            />
          </div>

          <div>
            <label className="text-sm font-semibold">Start time</label>
            <input
              type="time"
              name="startTime"
              value={form.startTime}
              onChange={change}
              className={input}
            />
          </div>

          <div>
            <label className="text-sm font-semibold">End time</label>
            <input
              type="time"
              name="endTime"
              value={form.endTime}
              onChange={change}
              className={input}
            />
          </div>

          <div>
            <label className="text-sm font-semibold">Organizer name</label>
            <input
              name="organizerName"
              value={form.organizerName}
              onChange={change}
              className={input}
            />
          </div>

          <div>
            <label className="text-sm font-semibold">Contact email</label>
            <input
              type="email"
              name="contactEmail"
              value={form.contactEmail}
              onChange={change}
              className={input}
            />
          </div>
        </div>

        <label className="block">Promotional video link (optional)<input type="url" name="videoUrl" value={form.videoUrl} onChange={change} className={input}/></label>
        <button
          disabled={loading}
          className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? "Saving..." : id?"Save event":"Create event"}
        </button>
      </form>
    </div>
  );
}
