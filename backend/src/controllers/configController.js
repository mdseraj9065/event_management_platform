import { asyncHandler } from "../utils/asyncHandler.js";

const fail = (message) => {
  throw Object.assign(new Error(message), { status: 400 });
};

const types = [
  "text",
  "textarea",
  "email",
  "phone",
  "number",
  "select",
  "radio",
  "checkbox",
  "date",
];

export const saveFields = asyncHandler(async (req, res) => {
  const { fields } = req.body;

  if (!Array.isArray(fields) || fields.length > 50) {
    fail("Invalid fields");
  }

  const names = new Set();

  const clean = fields.map((f) => {
    if (
      typeof f.label !== "string" ||
      !f.label.trim() ||
      f.label.length > 120 ||
      typeof f.name !== "string" ||
      !/^([a-zA-Z][a-zA-Z0-9_]{0,63})$/.test(f.name) ||
      ["constructor", "prototype"].includes(f.name) ||
      names.has(f.name) ||
      !types.includes(f.type)
    ) {
      fail("Invalid or duplicate field");
    }

    names.add(f.name);

    const options = ["select", "radio", "checkbox"].includes(f.type)
      ? f.options
      : [];

    if (
      !Array.isArray(options) ||
      options.length > 50 ||
      options.some(
        (o) => typeof o !== "string" || !o.trim() || o.length > 200,
      ) ||
      new Set(options).size !== options.length ||
      (["select", "radio", "checkbox"].includes(f.type) && !options.length)
    ) {
      fail("Provide unique options");
    }

    const result = {
      label: f.label.trim(),
      name: f.name,
      type: f.type,
      required: f.required === true,
      options,
    };

    for (const k of ["minLength", "maxLength", "min", "max"]) {
      if (f[k] !== undefined && f[k] !== null && f[k] !== "") {
        const n = Number(f[k]);

        if (
          !Number.isFinite(n) ||
          (k.endsWith("Length") && (!Number.isInteger(n) || n < 0 || n > 10000))
        ) {
          fail("Invalid validation rule");
        }

        result[k] = n;
      }
    }

    if (result.min > result.max || result.minLength > result.maxLength) {
      fail("Minimum exceeds maximum");
    }

    return result;
  });

  if (!clean.some((f) => f.type === "email" && f.required)) {
    fail("Keep at least one required email field for confirmation");
  }

  req.event.formFields = clean;

  await req.event.save();

  res.json(req.event.formFields);
});

export const saveTickets = asyncHandler(async (req, res) => {
  const { tickets, maxRegistrations, registrationStart, registrationEnd } =
    req.body;

  if (!Array.isArray(tickets) || !tickets.length || tickets.length > 50) {
    fail("Add 1–50 categories");
  }

  const event = req.event;
  const ids = new Set();
  const names = new Set();

  const clean = tickets.map((t) => {
    const quantity = Number(t.quantity);

    if (
      typeof t.name !== "string" ||
      !t.name.trim() ||
      names.has(t.name.trim().toLowerCase()) ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1
    ) {
      fail("Invalid ticket category");
    }

    names.add(t.name.trim().toLowerCase());

    const old = t._id ? event.tickets.id(t._id) : null;

    if (t._id && (!old || ids.has(t._id))) {
      fail("Invalid ticket ID");
    }

    if (old) {
      ids.add(t._id);
    }

    if (quantity < (old?.registered || 0)) {
      fail("Quantity below registrations");
    }

    return {
      ...(old ? { _id: old._id } : {}),
      name: t.name.trim(),
      quantity,
      description: String(t.description || "").slice(0, 500),
      registered: old?.registered || 0,
    };
  });

  if (event.tickets.some((t) => t.registered && !ids.has(String(t._id)))) {
    fail("Cannot remove a ticket with registrations");
  }

  const total = clean.reduce((n, t) => n + t.registered, 0);
  const limit = Number(maxRegistrations);

  if (!Number.isSafeInteger(limit) || limit < 1 || limit < total) {
    fail("Invalid event capacity");
  }

  const start = new Date(registrationStart);
  const end = new Date(registrationEnd);

  if (
    !registrationStart ||
    !registrationEnd ||
    !Number.isFinite(+start) ||
    !Number.isFinite(+end) ||
    start >= end
  ) {
    fail("Choose a valid registration window");
  }

  Object.assign(event, {
    tickets: clean,
    maxRegistrations: limit,
    registrationStart: start,
    registrationEnd: end,
  });

  await event.save();

  res.json(event);
});
