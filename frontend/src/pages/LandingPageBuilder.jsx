import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";

const DEFAULT_SECTIONS = [
  { type: "about", title: "About the Event", content: "", enabled: true },
  { type: "schedule", title: "Event Schedule", content: "", enabled: true },
  { type: "speakers", title: "Speakers / Guests", content: "", enabled: true },
  { type: "sponsors", title: "Sponsors", content: "", enabled: true },
  { type: "venue", title: "Venue Details", content: "", enabled: true },
  { type: "faqs", title: "FAQs", content: "", enabled: true },
  { type: "contact", title: "Contact Information", content: "", enabled: true },
];

const DEFAULT_PAGE = {
  template: "modern",
  heading: "",
  subheading: "",
  description: "",
  highlights: [],
  theme: {
    primaryColor: "#4f46e5",
    backgroundColor: "#ffffff",
    textColor: "#0f172a",
    font: "inter",
  },
  sections: DEFAULT_SECTIONS,
  images: [],
};

const SECTION_TYPES = [
  "about",
  "schedule",
  "speakers",
  "sponsors",
  "venue",
  "faqs",
  "contact",
];

const FONT_OPTIONS = [
  { value: "inter", label: "Inter" },
  { value: "poppins", label: "Poppins" },
  { value: "roboto", label: "Roboto" },
];

const input =
  "mt-1 w-full rounded-lg border border-slate-200 p-3 outline-none focus:border-indigo-500";

// Create an independent snapshot
function clonePage(value) {
  return JSON.parse(JSON.stringify(value));
}

export default function LandingPageBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [page, setPage] = useState(() => clonePage(DEFAULT_PAGE));
  const [savedSnapshot, setSavedSnapshot] = useState(null);

  const [event, setEvent] = useState(null);
  const [preview, setPreview] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [uploading,setUploading]=useState(false);
  const [dragIndex,setDragIndex]=useState(null);

  const [error, setError] = useState("");

  // Compare current page with the last saved version
  const hasChanges =
    savedSnapshot === null ||
    JSON.stringify(page) !== JSON.stringify(savedSnapshot);

  // Publish is enabled only when a saved page exists
  // and there are no unsaved changes
  const canPublish = savedSnapshot !== null && !hasChanges;

  // Load event and landing page
  useEffect(() => {
    let cancelled = false;

    async function loadPage() {
      try {
        const [pageResponse, eventResponse] = await Promise.all([
          api.get(`/events/${id}/landing-page`),
          api.get(`/events/${id}`),
        ]);

        if (cancelled) return;

        setEvent(eventResponse.data);

        const saved = pageResponse.data.landingPage;

        if (saved) {
          const loadedPage = {
            ...clonePage(DEFAULT_PAGE),
            ...saved,
            theme: {
              ...DEFAULT_PAGE.theme,
              ...(saved.theme || {}),
            },
            sections: Array.isArray(saved.sections)
              ? saved.sections.map((section) => ({ ...section }))
              : clonePage(DEFAULT_SECTIONS),
            highlights: saved.highlights || [],
            images: saved.images || [],
          };

          setPage(clonePage(loadedPage));
          setSavedSnapshot(clonePage(loadedPage));
        } else {
          const initialPage = clonePage(DEFAULT_PAGE);

          setPage(initialPage);
          setSavedSnapshot(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Could not load landing page",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadPage();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Update main page fields
  function updateField(field, value) {
    setPage((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  // Update theme
  function updateTheme(field, value) {
    setPage((prev) => ({
      ...prev,
      theme: {
        ...prev.theme,
        [field]: value,
      },
    }));
  }

  // Update section
  function updateSection(index, field, value) {
    setPage((prev) => ({
      ...prev,
      sections: prev.sections.map((section, i) =>
        i === index ? { ...section, [field]: value } : section,
      ),
    }));
  }

  // Move sections
  function moveSection(index, direction) {
    const nextIndex = index + direction;

    if (nextIndex < 0 || nextIndex >= page.sections.length) {
      return;
    }

    const sections = [...page.sections];

    [sections[index], sections[nextIndex]] = [
      sections[nextIndex],
      sections[index],
    ];

    updateField("sections", sections);
  }

  // Add section
  function addSection(type) {
    if (page.sections.some((section) => section.type === type)) {
      setError("This section has already been added.");
      return;
    }

    const titles = {
      about: "About the Event",
      schedule: "Event Schedule",
      speakers: "Speakers / Guests",
      sponsors: "Sponsors",
      venue: "Venue Details",
      faqs: "FAQs",
      contact: "Contact Information",
    };

    updateField("sections", [
      ...page.sections,
      {
        type,
        title: titles[type],
        content: "",
        enabled: true,
      },
    ]);

    setError("");
  }

  // Remove section
  function removeSection(index) {
    updateField(
      "sections",
      page.sections.filter((_, i) => i !== index),
    );
  }

  // Add highlight
  function addHighlight() {
    updateField("highlights", [...page.highlights, ""]);
  }

  // Update highlight
  function updateHighlight(index, value) {
    updateField(
      "highlights",
      page.highlights.map((item, i) => (i === index ? value : item)),
    );
  }

  // Remove highlight
  function removeHighlight(index) {
    updateField(
      "highlights",
      page.highlights.filter((_, i) => i !== index),
    );
  }

  // Upload image
  async function uploadImage(file) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5MB.");
      return;
    }

    const data = new FormData();
    data.append("image", file);

    try {
      setError(""); setUploading(true);

      const response = await api.post(
        `/events/${id}/landing-page/images`,
        data,
      );

      setPage((prev) => ({
        ...prev,
        images: [...prev.images, response.data.image],
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Image upload failed");
    } finally {setUploading(false);}
  }

  // Save landing page
  async function savePage() {
    if (!hasChanges || saving || publishing || uploading) return;

    setSaving(true);
    setError("");

    // Capture exactly what is being saved
    const pageToSave = clonePage(page);

    try {
      await api.put(`/events/${id}/landing-page`, pageToSave);

      // Update snapshot after successful API response
      setSavedSnapshot(clonePage(pageToSave));
    } catch (err) {
      setError(err.response?.data?.message || "Could not save landing page");
    } finally {
      setSaving(false);
    }
  }

  // Publish landing page
  async function publishPage() {
    if (!canPublish || saving || publishing || uploading) return;

    setPublishing(true);
    setError("");

    try {
      await api.patch(`/events/${id}/landing-page/publish`);

      navigate("/events");
    } catch (err) {
      setError(err.response?.data?.message || "Could not publish landing page");
    } finally {
      setPublishing(false);
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg font-semibold text-slate-600">
          Loading landing page...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl p-5">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            onClick={() => navigate("/events")}
            className="mb-3 text-sm text-indigo-600"
          >
            ← Back to events
          </button>

          <h1 className="text-3xl font-bold">Landing Page Builder</h1>

          <p className="mt-1 text-sm text-slate-500">
            Design the public page for {event?.name || "your event"}.
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2">
          {/* Preview */}
          <button
            type="button"
            onClick={() => setPreview(true)}
            className="rounded-xl border px-4 py-2 hover:bg-slate-50"
          >
            Preview
          </button>

          {/* Save */}
          <button
            type="button"
            onClick={savePage}
            disabled={!hasChanges || saving || publishing || uploading}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>

          {/* Publish */}
          <button
            type="button"
            onClick={publishPage}
            disabled={!canPublish || saving || publishing || uploading}
            className="rounded-xl bg-green-600 px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {publishing ? "Publishing..." : "Publish"}
          </button>
        </div>
      </div>

      {/* Change status */}
      <div className="mb-4 text-sm">
        {savedSnapshot === null ? (
          <span className="text-amber-600">New page - not saved yet</span>
        ) : hasChanges ? (
          <span className="text-amber-600">You have unsaved changes</span>
        ) : (
          <span className="text-green-600">All changes saved</span>
        )}
      </div>

      {/* Error */}
      {error && (
        <p className="mb-5 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>
      )}

      {/* Preview modal */}
      {preview && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-white">
          <div className="sticky top-0 z-50 flex items-center justify-between border-b bg-white p-4 shadow">
            <h2 className="text-xl font-bold">Landing Page Preview</h2>

            <button
              type="button"
              onClick={() => setPreview(false)}
              className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
            >
              Close Preview
            </button>
          </div>

          <LandingPreview page={page} event={event} />
        </div>
      )}

      {/* Builder */}
      <div className="space-y-6 rounded-2xl border bg-white p-6">
        {/* Templates */}
        <section>
          <h2 className="mb-3 text-xl font-bold">Choose a template</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                value: "modern",
                label: "Modern",
                description: "Bold headings and clean sections",
              },
              {
                value: "classic",
                label: "Classic",
                description: "Traditional event website layout",
              },
            ].map((template) => (
              <button
                type="button"
                key={template.value}
                onClick={() => updateField("template", template.value)}
                className={`rounded-xl border p-5 text-left transition ${
                  page.template === template.value
                    ? "border-indigo-600 bg-indigo-50"
                    : "hover:border-slate-500"
                }`}
              >
                <h3 className="font-bold">{template.label}</h3>

                <p className="mt-1 text-sm text-slate-500">
                  {template.description}
                </p>

                {page.template === template.value && (
                  <span className="mt-2 block text-xs font-semibold text-indigo-600">
                    Selected
                  </span>
                )}
              </button>
            ))}
          </div>
        </section>

        {/* Page content */}
        <section>
          <h2 className="mb-3 text-xl font-bold">Page content</h2>

          <label className="text-sm font-semibold">Main heading</label>

          <input
            className={input}
            value={page.heading}
            onChange={(e) => updateField("heading", e.target.value)}
            placeholder="Welcome to Tech Summit 2027"
          />

          <label className="mt-4 block text-sm font-semibold">Subheading</label>

          <input
            className={input}
            value={page.subheading}
            onChange={(e) => updateField("subheading", e.target.value)}
            placeholder="Connect. Learn. Innovate."
          />

          <label className="mt-4 block text-sm font-semibold">
            Description
          </label>

          <textarea
            className={input}
            rows="4"
            value={page.description}
            onChange={(e) => updateField("description", e.target.value)}
            placeholder="Describe your event..."
          />
        </section>

        {/* Highlights */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-bold">Event highlights</h2>

            <button
              type="button"
              onClick={addHighlight}
              className="text-sm font-semibold text-indigo-600"
            >
              + Add highlight
            </button>
          </div>

          {page.highlights.map((highlight, index) => (
            <div key={index} className="mb-2 flex gap-2">
              <input
                className={input}
                value={highlight}
                onChange={(e) => updateHighlight(index, e.target.value)}
                placeholder="e.g. Expert speakers"
              />

              <button
                type="button"
                onClick={() => removeHighlight(index)}
                className="px-3 text-red-600"
              >
                Remove
              </button>
            </div>
          ))}
        </section>

        {/* Sections */}
        <section>
          <h2 className="mb-3 text-xl font-bold">Page sections</h2>

          <div className="space-y-4">
            {page.sections.map((section, index) => (
              <div
                key={section.type}
                onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(dragIndex!==null){const arr=[...page.sections];arr.splice(index,0,arr.splice(dragIndex,1)[0]);updateField("sections",arr);setDragIndex(null)}}}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold"><span draggable onDragStart={e=>{setDragIndex(index);e.dataTransfer.setData("text/plain",String(index))}} onDragEnd={()=>setDragIndex(null)} className="cursor-grab mr-2" title="Drag to reorder">☰</span>{section.type.toUpperCase()}</h3>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveSection(index, -1)}
                      className="rounded border px-3 py-1 disabled:opacity-30"
                    >
                      ↑
                    </button>

                    <button
                      type="button"
                      disabled={index === page.sections.length - 1}
                      onClick={() => moveSection(index, 1)}
                      className="rounded border px-3 py-1 disabled:opacity-30"
                    >
                      ↓
                    </button>

                    <button
                      type="button"
                      onClick={() => removeSection(index)}
                      className="rounded border px-3 py-1 text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <label className="text-sm font-semibold">Section heading</label>

                <input
                  className={input}
                  value={section.title}
                  onChange={(e) =>
                    updateSection(index, "title", e.target.value)
                  }
                />

                <label className="mt-3 block text-sm font-semibold">
                  Section content
                </label>

                <textarea
                  className={input}
                  rows="4"
                  value={section.content}
                  onChange={(e) =>
                    updateSection(index, "content", e.target.value)
                  }
                  placeholder={`Write your ${section.title} details here...`}
                />

                <label className="mt-3 flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={section.enabled}
                    onChange={(e) =>
                      updateSection(index, "enabled", e.target.checked)
                    }
                  />
                  Show this section on the page
                </label>
              </div>
            ))}
          </div>

          {/* Add section */}
          <div className="mt-4">
            <label className="text-sm font-semibold">Add a section</label>

            <div className="mt-2 flex flex-wrap gap-2">
              {SECTION_TYPES.filter(
                (type) =>
                  !page.sections.some((section) => section.type === type),
              ).map((type) => (
                <button
                  type="button"
                  key={type}
                  onClick={() => addSection(type)}
                  className="rounded-lg border px-3 py-2 text-sm capitalize hover:border-indigo-500"
                >
                  + {type}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Images */}
        <section>
          <h2 className="mb-3 text-xl font-bold">Page images</h2><p className="text-sm text-slate-500">The first image is the custom banner. {uploading?"Uploading…":""}</p>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading}
            onChange={(e) => {
              uploadImage(e.target.files?.[0]);
              e.target.value = "";
            }}
            className="block w-full text-sm"
          />

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {page.images.map((image, index) => (
              <div
                key={image.publicId || image.url || index}
                className="relative"
              >
                <img
                  src={image.url}
                  alt={`Event image ${index + 1}`}
                  className="h-32 w-full rounded-xl object-cover"
                />

                <button
                  type="button"
                  onClick={() =>
                    updateField(
                      "images",
                      page.images.filter((_, i) => i !== index),
                    )
                  }
                  className="absolute right-2 top-2 rounded bg-white px-2 py-1 text-xs text-red-600 shadow"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Theme */}
        <section>
          <h2 className="mb-3 text-xl font-bold">Customize appearance</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-semibold">Primary color</label>

              <input
                type="color"
                value={page.theme.primaryColor}
                onChange={(e) => updateTheme("primaryColor", e.target.value)}
                className="mt-2 h-12 w-full"
              />
            </div>

            <div>
              <label className="text-sm font-semibold">Background color</label>

              <input
                type="color"
                value={page.theme.backgroundColor}
                onChange={(e) => updateTheme("backgroundColor", e.target.value)}
                className="mt-2 h-12 w-full"
              />
            </div>

            <div>
              <label className="text-sm font-semibold">Text color</label>

              <input
                type="color"
                value={page.theme.textColor}
                onChange={(e) => updateTheme("textColor", e.target.value)}
                className="mt-2 h-12 w-full"
              />
            </div>

            <div>
              <label className="text-sm font-semibold">Font</label>

              <select
                className={input}
                value={page.theme.font}
                onChange={(e) => updateTheme("font", e.target.value)}
              >
                {FONT_OPTIONS.map((font) => (
                  <option key={font.value} value={font.value}>
                    {font.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

// Landing Page Preview
export function LandingPreview({ page, event }) {
  const theme = page.theme || {};

  const fontFamily = {
    inter: "Inter, sans-serif",
    poppins: "Poppins, sans-serif",
    roboto: "Roboto, sans-serif",
  };

  return (
    <main
      style={{
        backgroundColor: theme.backgroundColor || "#ffffff",
        color: theme.textColor || "#0f172a",
        fontFamily: fontFamily[theme.font] || "Inter, sans-serif",
      }}
      className="min-h-screen"
    >
      {/* Hero */}
      <header
        style={{
          backgroundColor: theme.primaryColor || "#4f46e5",
        }}
        className={`px-6 py-20 text-center text-white ${
          page.template === "classic" ? "border-b-8 border-black/10 !text-left" : ""
        }`}
      >
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest">
          {event?.name}
        </p>

        <h1 className="text-4xl font-extrabold sm:text-6xl">
          {page.heading || event?.name || "Your event heading"}
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-lg">{page.subheading}</p>

        {event?.logo?.url && <img className="h-20 w-20 object-contain mx-auto my-4 bg-white rounded-xl" src={event.logo.url} alt="Event logo"/>}
        {event?.date && (
          <p className="mt-5">{new Date(event.date).toLocaleDateString()}</p>
        )}
      </header>

      {(page.images?.[0]?.url || event?.banner?.url) && <img src={page.images?.[0]?.url || event.banner.url} alt="Event banner" className="max-h-96 w-full object-cover"/>}
      <div className="mx-auto max-w-5xl px-5 py-12">
        {/* Description */}
        {page.description && (
          <p className="mb-10 text-center text-lg leading-8">
            {page.description}
          </p>
        )}

        {/* Highlights */}
        {page.highlights?.filter(Boolean).length > 0 && (
          <div className="mb-12 grid gap-4 sm:grid-cols-3">
            {page.highlights.filter(Boolean).map((item, index) => (
              <div
                key={index}
                className="rounded-xl border p-5 text-center font-semibold"
              >
                {item}
              </div>
            ))}
          </div>
        )}

        {/* Gallery */}
        {/* {page.images?.length > 0 && (
          <div className="mb-12 grid gap-4 sm:grid-cols-2">
            {page.images.map((image, index) => (
              <img
                key={image.publicId || image.url || index}
                src={image.url}
                alt={`Event gallery ${index + 1}`}
                className="max-h-80 w-full rounded-2xl object-cover"
              />
            ))}
          </div>
        )} */}

        {/* Dynamic sections */}
        {(page.sections || [])
          .filter((section) => section.enabled)
          .map((section) => (
            <section key={section.type} className="border-b py-9 last:border-0">
              <h2
                style={{
                  color: theme.primaryColor || "#4f46e5",
                }}
                className="mb-4 text-2xl font-bold"
              >
                {section.title}
              </h2>

              <p className="whitespace-pre-line leading-8">
                {section.content || "Add content for this section."}
              </p>
            </section>
          ))}
      </div>

      <div className="max-w-5xl mx-auto px-5 pb-8"><p>{event?.venue} {event?.startTime} {event?.endTime}</p><p>{event?.organizerName} {event?.contactEmail}</p>{event?.videoUrl&&/^https?:\/\//.test(event.videoUrl)&&<a href={event.videoUrl} target="_blank" rel="noreferrer" className="underline">Watch promotional video</a>}</div>
      {/* Footer */}
      <footer
        style={{
          backgroundColor: theme.primaryColor || "#4f46e5",
        }}
        className="p-8 text-center text-white"
      >
        {event?.name}
      </footer>
    </main>
  );
}
