import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";

export default function PublicEventPage() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadEvent() {
      try {
        const response = await api.get(`/events/public/${slug}`);
        setEvent(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Event page not found");
      } finally {
        setLoading(false);
      }
    }

    loadEvent();
  }, [slug]);

  if (loading) {
    return <div className="p-10 text-center">Loading event...</div>;
  }

  if (error || !event) {
    return (
      <div className="p-10 text-center text-red-600">
        {error || "Event not found"}
      </div>
    );
  }

  const page = event.landingPage;
  const theme = page.theme || {};

  const fonts = {
    inter: "Inter, sans-serif",
    poppins: "Poppins, sans-serif",
    roboto: "Roboto, sans-serif",
  };

  return (
    <main
      style={{
        backgroundColor: theme.backgroundColor || "#ffffff",
        color: theme.textColor || "#0f172a",
        fontFamily: fonts[theme.font] || "Inter, sans-serif",
      }}
      className="min-h-screen"
    >
      <header
        style={{ backgroundColor: theme.primaryColor || "#4f46e5" }}
        className="px-5 py-20 text-center text-white"
      >
        {event.logo?.url && (
          <img
            src={event.logo.url}
            alt={`${event.name} logo`}
            className="mx-auto mb-6 h-20 w-20 rounded-full bg-white object-contain p-2"
          />
        )}

        <h1 className="text-4xl font-extrabold sm:text-6xl">
          {page.heading || event.name}
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-lg">{page.subheading}</p>

        <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm">
          {event.date && (
            <span>{new Date(event.date).toLocaleDateString()}</span>
          )}
          {event.venue && <span>{event.venue}</span>}
        </div>
      </header>

      {event.banner?.url && (
        <img
          src={event.banner.url}
          alt={`${event.name} banner`}
          className="max-h-[450px] w-full object-cover"
        />
      )}

      <div className="mx-auto max-w-5xl px-5 py-12">
        {page.description && (
          <p className="mb-10 text-center text-lg leading-8">
            {page.description}
          </p>
        )}

        {page.highlights?.length > 0 && (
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

        {/* {page.images?.length > 0 && (
          <div className="mb-12 grid gap-4 sm:grid-cols-2">
            {page.images.map((image, index) => (
              <img
                key={image.publicId || index}
                src={image.url}
                alt={`Event image ${index + 1}`}
                className="max-h-80 w-full rounded-2xl object-cover"
              />
            ))}
          </div>
        )} */}

        {page.sections
          ?.filter((section) => section.enabled)
          .map((section) => (
            <section
              key={section.type}
              className="border-b py-10 last:border-0"
            >
              <h2
                style={{ color: theme.primaryColor }}
                className="mb-4 text-2xl font-bold"
              >
                {section.title}
              </h2>

              <p className="whitespace-pre-line leading-8">{section.content}</p>
            </section>
          ))}
      </div>

      <footer
        style={{ backgroundColor: theme.primaryColor || "#4f46e5" }}
        className="p-8 text-center text-white"
      >
        <h2 className="text-xl font-bold">{event.name}</h2>
        {event.contactEmail && (
          <a
            href={`mailto:${event.contactEmail}`}
            className="mt-2 inline-block underline"
          >
            Contact organizer
          </a>
        )}
      </footer>
    </main>
  );
}
