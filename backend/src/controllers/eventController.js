import mongoose from "mongoose";
import slugify from "slugify";
import Event from "../models/Event.js";
import Registration from "../models/Registration.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const imageUrl = (file) =>
  !file
    ? ""
    : /^https?:/.test(file.path)
      ? file.path
      : `${process.env.PUBLIC_API_URL || "http://localhost:5000"}/uploads/${file.filename}`;

const defaults = [
  {
    type: "about",
    title: "About the Event",
    content: "Tell visitors what makes this event special.",
  },
  {
    type: "schedule",
    title: "Event Schedule",
    content: "Add the agenda and important timings.",
  },
  {
    type: "speakers",
    title: "Speakers / Guests",
    content: "Introduce your speakers and guests.",
  },
  {
    type: "venue",
    title: "Venue Details",
    content: "Share venue and travel information.",
  },
  {
    type: "faq",
    title: "FAQs",
    content: "Answer common participant questions.",
  },
  {
    type: "contact",
    title: "Contact Information",
    content: "How participants can contact you.",
  },
];

async function uniqueSlug(name) {
  const base = slugify(name, { lower: true, strict: true }) || "event";

  let slug = base;
  let i = 1;

  while (await Event.exists({ slug })) {
    slug = `${base}-${i++}`;
  }

  return slug;
}

// Create event

export const createEvent = asyncHandler(async (req, res) => {
  const { name, ...rest } = req.body;

  if (!name?.trim()) {
    return res.status(400).json({
      message: "Event name is required",
    });
  }

  const logoFile = req.files?.logo?.[0];
  const bannerFile = req.files?.banner?.[0];

  const event = await Event.create({
    ...pickDetails(rest),

    name: name.trim(),
    slug: await uniqueSlug(name),
    organization: req.organization.id,

    logo: {
      url: imageUrl(logoFile),
      publicId: logoFile?.filename || "",
    },

    banner: {
      url: imageUrl(bannerFile),
      publicId: bannerFile?.filename || "",
    },

    sections: defaults,

    formFields: [
      {
        label: "Full name",
        name: "fullName",
        type: "text",
        required: true,
      },
      {
        label: "Email",
        name: "email",
        type: "email",
        required: true,
      },
      {
        label: "Phone",
        name: "phone",
        type: "phone",
        required: false,
      },
    ],

    tickets: [
      {
        name: "General",
        quantity: 100,
      },
    ],
  });

  res.status(201).json(event);
});

// List events

export const listEvents = asyncHandler(async (req, res) => {
  const events = await Event.find({
    organization: req.organization.id,
  }).sort({
    createdAt: -1,
  });

  res.json(events);
});

// Get single event

export const getEvent = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.id,
    organization: req.organization.id,
  });

  if (!event) {
    return res.status(404).json({
      message: "Event not found",
    });
  }

  res.json(event);
});

// Update event

export const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.id,
    organization: req.organization.id,
  });

  if (!event) {
    return res.status(404).json({
      message: "Event not found",
    });
  }

  Object.assign(event, pickDetails(req.body));

  if (req.files?.logo?.[0]) {
    event.logo = {
      url: imageUrl(req.files.logo[0]),
      publicId: req.files.logo[0].filename,
    };
  }

  if (req.files?.banner?.[0]) {
    event.banner = {
      url: imageUrl(req.files.banner[0]),
      publicId: req.files.banner[0].filename,
    };
  }

  if (req.body.status !== undefined) {
    if (
      !["draft", "published", "closed", "cancelled"].includes(req.body.status)
    ) {
      return res.status(400).json({
        message: "Invalid status",
      });
    }

    if (event.moderated && ["published", "closed"].includes(req.body.status)) {
      throw Object.assign(
        new Error("Event removed by platform administrator"),
        { status: 403 },
      );
    }

    if (
      req.body.status === "closed" &&
      !["published", "closed"].includes(event.status)
    ) {
      throw Object.assign(
        new Error("Publish event before closing registration"),
        { status: 400 },
      );
    }

    if (req.body.status === "published") {
      publish(event);
    } else {
      event.status = req.body.status;
    }
  }

  await event.save();

  res.json(event);
});

// Delete event and its registrations

export const deleteEvent = asyncHandler(async (req, res) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const event = await Event.findOneAndDelete(
        {
          _id: req.params.id,
          organization: req.organization.id,
        },
        { session },
      );

      if (!event) {
        throw Object.assign(new Error("Event not found"), { status: 404 });
      }

      await Registration.deleteMany(
        {
          event: event.id,
          organization: req.organization.id,
        },
        { session },
      );
    });
  } finally {
    await session.endSession();
  }

  res.json({
    message: "Event and registrations deleted",
  });
});

// Get public event

export const publicEvent = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    slug: req.params.slug,

    moderated: {
      $ne: true,
    },

    status: {
      $in: ["published", "closed"],
    },
  }).populate("organization", "name logo description isActive");

  if (!event || !event.organization?.isActive) {
    return res.status(404).json({
      message: "Published event not found",
    });
  }

  const result = event.toObject();

  result.landingPage = result.publishedPage || result.landingPage;

  delete result.publishedPage;

  res.json(result);
});

// Dashboard

export const dashboard = asyncHandler(async (req, res) => {
  const orgId = req.organization.id;
  const today = new Date();

  // Set today's date to midnight

  today.setHours(0, 0, 0, 0);

  const [
    totalEvents,
    activeEvents,
    totalRegistrations,
    upcomingEvents,
    pastEvents,
    recentRegistrations,
  ] = await Promise.all([
    // Total events

    Event.countDocuments({
      organization: orgId,
    }),

    // Published events

    Event.countDocuments({
      organization: orgId,
      status: "published",
    }),

    // Total registrations

    Registration.countDocuments({
      organization: orgId,
    }),

    // Upcoming events

    Event.find({
      organization: orgId,
      date: {
        $gte: today,
      },
    }).sort({
      date: 1,
    }),

    // Past events

    Event.find({
      organization: orgId,
      date: {
        $lt: today,
      },
    }).sort({
      date: -1,
    }),

    // Recent registrations

    Registration.find({
      organization: orgId,
    })
      .populate("event", "name")
      .sort({
        createdAt: -1,
      })
      .limit(5),
  ]);

  res.status(200).json({
    totalEvents,
    activeEvents,
    totalRegistrations,
    upcomingEvents,
    pastEvents,
    recentRegistrations,
  });
});

// Get event participants

export const participants = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.id,
    organization: req.organization.id,
  });

  if (!event) {
    return res.status(404).json({
      message: "Event not found",
    });
  }

  const registrations = await Registration.find({
    event: event.id,
    organization: req.organization.id,
  }).sort({
    createdAt: -1,
  });

  res.json({
    event,
    registrations,
  });
});

// Get landing page configuration

export const getLandingPage = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.id,
    organization: req.organization.id,
  });

  if (!event) {
    return res.status(404).json({
      message: "Event not found",
    });
  }

  res.json({
    landingPage: event.landingPage,
  });
});

// Save landing page configuration

export const saveLandingPage = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.id,
    organization: req.organization.id,
  });

  if (!event) {
    return res.status(404).json({
      message: "Event not found",
    });
  }

  const {
    template,
    heading,
    subheading,
    description,
    highlights,
    theme,
    sections,
    images,
  } = req.body;

  if (!["modern", "classic"].includes(template)) {
    return res.status(400).json({
      message: "Invalid template",
    });
  }

  const validText = (v, n) => typeof v === "string" && v.length <= n;

  const sectionTypes = [
    "about",
    "schedule",
    "speakers",
    "sponsors",
    "venue",
    "faqs",
    "contact",
  ];

  if (
    !validText(heading, 300) ||
    !validText(subheading, 500) ||
    !validText(description, 10000) ||
    !Array.isArray(highlights) ||
    highlights.length > 50 ||
    highlights.some((x) => !validText(x, 500)) ||
    !theme ||
    ![theme.primaryColor, theme.backgroundColor, theme.textColor].every(
      (c) => typeof c === "string" && /^#[a-f0-9]{6}$/i.test(c),
    ) ||
    !["inter", "poppins", "roboto"].includes(theme.font) ||
    !Array.isArray(sections) ||
    sections.length > 7 ||
    sections.some(
      (s) =>
        !sectionTypes.includes(s.type) ||
        !validText(s.title, 200) ||
        !validText(s.content, 10000) ||
        typeof s.enabled !== "boolean",
    ) ||
    new Set(sections.map((s) => s.type)).size !== sections.length ||
    !Array.isArray(images) ||
    images.length > 30 ||
    images.some(
      (i) => !i || typeof i.url !== "string" || !/^https?:\/\//.test(i.url),
    )
  ) {
    return res.status(400).json({
      message: "Invalid landing page configuration",
    });
  }

  event.landingPage = {
    ...(event.landingPage.toObject?.() || event.landingPage),

    template,
    heading,
    subheading,
    description,
    highlights,
    theme,

    sections: sections.map(({ type, title, content, enabled }) => ({
      type,
      title,
      content,
      enabled,
    })),

    images: images.map(({ url, publicId }) => ({
      url,
      publicId,
    })),
  };

  await event.save();

  res.json({
    message: "Landing page saved successfully",
    landingPage: event.landingPage,
  });
});

// Publish landing page

export const publishLandingPage = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    _id: req.params.id,
    organization: req.organization.id,
  });

  if (!event) {
    return res.status(404).json({
      message: "Event not found",
    });
  }

  if (!event.landingPage?.heading?.trim()) {
    return res.status(400).json({
      message: "Add a landing page heading before publishing",
    });
  }

  publish(event);

  await event.save();

  res.json({
    message: "Landing page published successfully",
    url: `/event/${event.slug}`,
  });
});

// Get public landing page

export const getPublicLandingPage = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    slug: req.params.slug,
    status: "published",
    "landingPage.isPublished": true,
  }).select("-__v");

  if (!event) {
    return res.status(404).json({
      message: "Published event page not found",
    });
  }

  res.json(event);
});

// Upload landing page image

export const uploadLandingPageImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      message: "Please select an image",
    });
  }

  // The image has already been uploaded by the route middleware.
  // Extract its URL and public ID.

  const url = imageUrl(req.file);
  const publicId = req.file.filename;

  res.status(201).json({
    image: {
      url,
      publicId,
    },
  });
});

// Pick and validate event details

function pickDetails(body) {
  const out = {};

  for (const k of [
    "name",
    "description",
    "category",
    "date",
    "startTime",
    "endTime",
    "venue",
    "mode",
    "organizerName",
    "contactEmail",
    "videoUrl",
  ]) {
    if (typeof body[k] === "string") {
      out[k] = body[k];
    }
  }

  if (
    out.contactEmail &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.contactEmail)
  ) {
    throw Object.assign(new Error("Invalid contact email"), { status: 400 });
  }

  if (out.videoUrl && !/^https?:\/\//.test(out.videoUrl)) {
    throw Object.assign(new Error("Invalid video URL"), { status: 400 });
  }

  if (out.startTime && out.endTime && out.startTime >= out.endTime) {
    throw Object.assign(new Error("End time must be after start time"), {
      status: 400,
    });
  }

  if (out.name !== undefined && !out.name.trim()) {
    throw Object.assign(new Error("Event name required"), { status: 400 });
  }

  return out;
}

// Validate and publish event

function publish(event) {
  if (event.moderated) {
    throw Object.assign(new Error("Event removed by platform administrator"), {
      status: 403,
    });
  }

  if (!event.landingPage.heading?.trim()) {
    throw Object.assign(
      new Error("Save a landing page heading before publishing"),
      { status: 400 },
    );
  }

  if (
    !event.registrationStart ||
    !event.registrationEnd ||
    !event.maxRegistrations
  ) {
    throw Object.assign(
      new Error(
        "Save ticket capacity and registration dates before publishing",
      ),
      { status: 400 },
    );
  }

  if (!event.tickets.length) {
    throw Object.assign(new Error("Add a ticket category"), { status: 400 });
  }

  if (!event.formFields.some((f) => f.type === "email" && f.required)) {
    throw Object.assign(
      new Error("Add a required email field for confirmation"),
      { status: 400 },
    );
  }

  event.landingPage.isPublished = true;

  event.publishedPage = event.landingPage.toObject?.() || event.landingPage;

  event.status = "published";
}

// Verify event ownership middleware

export const ownEvent = asyncHandler(async (req, res, next) => {
  const event = await Event.findOne({
    _id: req.params.id,
    organization: req.organization.id,
  });

  if (!event) {
    return res.status(404).json({
      message: "Event not found",
    });
  }

  req.event = event;

  next();
});
