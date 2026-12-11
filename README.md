# Evently – Event Management & Registration Platform


## 1. Project Overview

Evently is a full-stack MERN application that allows organizations to create, customize, publish and manage events through a centralized dashboard. Organizers can build event landing pages, configure dynamic registration forms, define ticket categories and registration capacity, and manage participant records. Participants can discover an event through its shared public URL and register without creating an organization account. A separate platform administrator interface provides organization and event moderation.

The project demonstrates REST API development, role-specific authentication, database relationships, dynamic forms, image upload handling, transactional registration and responsive frontend development.

## 2. Table of Contents

- [Features](#3-features)
- [Technology Stack](#4-technology-stack)
- [System Architecture](#5-system-architecture)
- [Project Structure](#6-project-structure)
- [Installation and Setup](#7-installation-and-setup)
- [Environment Variables](#8-environment-variables)
- [Application Routes](#9-application-routes)
- [User Workflow](#10-user-workflow)
- [REST API Documentation](#11-rest-api-documentation)
- [Database Design](#12-database-design)
- [Implementation Details](#13-implementation-details)
- [Security and Validation](#14-security-and-validation)
- [Testing](#15-testing)
- [Troubleshooting](#16-troubleshooting)
- [Deployment Guidelines](#17-deployment-guidelines)
- [Limitations and Future Enhancements](#18-limitations-and-future-enhancements)

## 3. Features

### Organization authentication
- Register an organization with name, email, phone, password, description and mandatory logo.
- Log in with email and password; access protected organization pages using JWT authentication.
- Password hashing with bcrypt and organization-level access restrictions.

### Organizer dashboard
- Total events, published events and total registrations.
- Upcoming and past events, ordered by event date.
- Five most recent participant registrations.

### Event management
- Create, view, edit and delete events.
- Configure name, description, category, date, time, venue, online/offline mode, organizer and contact information.
- Upload an event logo and banner; add a promotional video URL.
- Generate a unique URL-friendly slug.
- Manage draft, published, closed and cancelled states.

### Landing page builder
- Modern and classic templates.
- Custom heading, subheading, description and highlights.
- Configurable primary, background and text colors; Inter, Poppins and Roboto font choices.
- About, schedule, speakers, sponsors, venue, FAQs and contact sections.
- Section visibility and reordering, including desktop drag-and-drop and reorder buttons.
- Image gallery, live preview and saved draft configuration.
- Publish a snapshot of the landing page to a shareable public URL.

### Dynamic registration forms
- Nine field types: text, textarea, email, phone, number, select, radio, checkbox and date.
- Configurable labels, internal names, required status and choice options.
- Optional minimum/maximum lengths and numeric limits.
- Frontend and backend answer validation.
- At least one required email field for confirmation.

### Tickets and registration
- Multiple free ticket categories with names, descriptions and quantities.
- Event-wide registration limit and registration start/end dates.
- Ticket availability checks and automatic registered-count updates.
- Unique registration ID for every successful submission.
- MongoDB transactions coordinate registration records and capacity updates.
- Optional email confirmation using SMTP.

### Participant management
- View registration records and submitted answers.
- Search and filter participants.
- Export filtered participant data as CSV from the browser.

### Platform administration
- Separate administrator login at `/admin`.
- View organizations, events and total registrations across the platform.
- Activate or deactivate organization accounts.
- Take down events and prevent organizers from republishing moderated events.

## 4. Technology Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| Frontend | React 18, React DOM | Component-based user interface |
| Routing | React Router DOM 6 | Client-side navigation and protected pages |
| Styling | Tailwind CSS 3, PostCSS, Autoprefixer | Responsive UI styling |
| Icons | Lucide React | Interface icons |
| Build tooling | Vite 6 | Development server and production builds |
| HTTP client | Axios | Requests to the REST API |
| Backend | Node.js, Express 4 | HTTP server, routes and middleware |
| Database | MongoDB, Mongoose 8 | Persistent documents, schemas and transactions |
| Authentication | jsonwebtoken, bcryptjs | JWT signing and password hashing |
| File uploads | Multer, Cloudinary, multer-storage-cloudinary | Local or cloud image storage |
| Email | Nodemailer | SMTP registration confirmation |
| Utilities | dotenv, cors, slugify, Node.js crypto | Configuration, CORS, slugs and UUIDs |
| Development/testing | Nodemon, Node.js test runner | Server reload and unit tests |

## 5. System Architecture

```mermaid
flowchart TD
    O[Organization / Organizer] --> F[React + Vite frontend]
    P[Public participant] --> F
    A[Platform administrator] --> F
    F -->|Axios / REST API / JWT| E[Express server]
    E --> R[Routes and middleware]
    R --> C[Controllers and validation]
    C --> M[Mongoose models]
    M --> DB[(MongoDB replica set / Atlas)]
    R --> U[Multer upload middleware]
    U --> L[Local uploads directory]
    U --> CL[Optional Cloudinary]
    C --> N[Optional Nodemailer / SMTP]
```

The frontend handles interaction and presentation. Express routes connect incoming requests to controllers; middleware handles authentication and uploads. Controllers enforce business rules and interact with MongoDB through Mongoose. The database stores organization accounts, event configuration and participant registrations. Optional external services handle cloud media storage and confirmation email.

## 6. Project Structure

```text
Event Management Assign/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── cloud-config.js
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── configController.js
│   │   │   ├── eventController.js
│   │   │   └── registrationController.js
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   ├── models/
│   │   │   ├── Event.js
│   │   │   ├── Organization.js
│   │   │   └── Registration.js
│   │   ├── routes/
│   │   │   ├── adminRoutes.js
│   │   │   ├── authRoutes.js
│   │   │   └── eventRoutes.js
│   │   ├── utils/
│   │   │   ├── asyncHandler.js
│   │   │   ├── errorHandler.util.js
│   │   │   ├── jwt.util.js
│   │   │   ├── mailer.js
│   │   │   ├── response.util.js
│   │   │   └── validateAnswers.js
│   │   └── server.js
│   ├── test/
│   │   └── validation.test.js
│   ├── .env                  # Local configuration; do not commit
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── EventForm.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── RegistrationFields.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── layouts/
│   │   │   └── DashboardLayout.jsx
│   │   ├── pages/
│   │   │   ├── Admin.jsx
│   │   │   ├── AuthPage.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── EventManage.jsx
│   │   │   ├── Events.jsx
│   │   │   ├── LandingPageBuilder.jsx
│   │   │   ├── PublicEvent.jsx
│   │   │   └── PublicEventPage.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── validateAnswers.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── .gitignore
└── README.md
```

`PublicEvent.jsx` is the component registered for `/event/:slug` in `App.jsx`. Local uploads are created at runtime in the backend working directory.

## 7. Installation and Setup

### Prerequisites

- Node.js 20 or later and npm.
- MongoDB Atlas or a local MongoDB replica set.
- Git (optional for working with an extracted ZIP).
- Cloudinary and SMTP credentials only if using those integrations.

Extract the project archive and open a terminal in its root directory. Use separate terminals for the backend and frontend. Do not reuse packaged `node_modules` across operating systems.

### Step 1: Configure MongoDB

MongoDB Atlas is a convenient option because it supports transactions. Create a database user and configure network access, then use the connection URI in `MONGO_URI`.

For local MongoDB, use a replica set rather than standalone mode. Start MongoDB with an existing writable data directory:

```bash
mongod --dbpath <existing-data-directory> --replSet rs0 --bind_ip localhost
```

Initialize the replica set once in another terminal:

```bash
mongosh --eval 'rs.initiate()'
```

Example local URI:

```text
mongodb://localhost:27017/evently?replicaSet=rs0
```

### Step 2: Start the backend

```bash
cd backend
npm install
```

If the Cloudinary storage adapter causes an npm peer dependency conflict, use `npm install --legacy-peer-deps` as a development workaround and verify the resulting dependency tree. Create or update `backend/.env` using Section 8. The supplied archive has an `.env` file but no `.env.example`; use your own credentials.

```bash
npm run dev
```

Expected backend URL: `http://localhost:5001`.

Check the server endpoint: `http://localhost:5001/api/health`. A healthy HTTP response is `{"status":"ok"}`. Confirm the separate `MongoDB connected` terminal message as well: the health route itself does not check database readiness.

### Step 3: Start the frontend

In another terminal, from the project root:

```bash
cd frontend
npm install
npm run dev -- --port 5174 --strictPort
```

Open `http://localhost:5174` in your browser. Port 5174 is explicitly specified because the supplied Vite configuration does not set a port, while the backend CORS default expects 5174.

### Available npm scripts

| Directory | Command | Description |
| --- | --- | --- |
| backend | `npm run dev` | Start Express with Nodemon |
| backend | `npm start` | Start Express with Node.js |
| backend | `npm test` | Run validation unit tests |
| frontend | `npm run dev` | Start Vite development server |
| frontend | `npm run build` | Generate production build in `dist/` |
| frontend | `npm run preview` | Preview production build locally |

## 8. Environment Variables

### Backend: `backend/.env`

```dotenv
PORT=5001
MONGO_URI=mongodb://localhost:27017/evently?replicaSet=rs0
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5174
PUBLIC_API_URL=http://localhost:5001

# Optional SMTP integration
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
MAIL_FROM=

# Optional platform administrator
ADMIN_EMAIL=
ADMIN_PASSWORD_HASH=

# Optional Cloudinary integration
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

| Variable | Description |
| --- | --- |
| `PORT` | Backend listening port; defaults to 5001 |
| `MONGO_URI` | Required MongoDB connection string |
| `JWT_SECRET` | Required private token-signing secret |
| `CLIENT_URL` | Allowed frontend origin for CORS |
| `PUBLIC_API_URL` | Public backend origin used for local image URLs; set explicitly |
| `SMTP_HOST` | Mail provider SMTP hostname |
| `SMTP_PORT` | SMTP port; defaults to 587, port 465 enables secure mode |
| `SMTP_USER` / `SMTP_PASS` | Mail provider credentials |
| `MAIL_FROM` | Sender address; defaults to SMTP user |
| `ADMIN_EMAIL` | Administrator login email |
| `ADMIN_PASSWORD_HASH` | bcrypt hash of administrator password |
| `CLOUDINARY_CLOUD_NAME` | Selects Cloudinary storage when nonempty |
| `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Cloudinary credentials |

Generate a random JWT secret using Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### Frontend: `frontend/.env`

```dotenv
VITE_API_URL=http://localhost:5001/api
```

Vite exposes variables prefixed with `VITE_` to browser code. Never place passwords, database credentials or JWT secrets in frontend environment variables.

### Configure optional admin access

From the backend directory, after installing dependencies:

```bash
node --input-type=module -e "import bcrypt from 'bcryptjs'; console.log(await bcrypt.hash('YOUR_UNIQUE_PASSWORD', 12))"
```

Replace the sample password with a strong private password. Set `ADMIN_EMAIL` and copy the resulting hash into `ADMIN_PASSWORD_HASH`. Restart the backend and open `/admin`. No seeded administrator account is required.

### Configure optional image and email services

Leave all Cloudinary values empty to use local disk storage. If enabling Cloudinary, provide all three credentials. For SMTP, provide valid provider credentials, host, port and authorized sender address. Restart the backend after environment changes.

**Important:** Never commit `.env`, real credentials, generated uploads containing personal information, or `node_modules`. The supplied ZIP contains environment files and Git metadata; check both before sharing or publishing the repository, and rotate any real secrets that may have been exposed.

## 9. Application Routes

| Frontend path | Access | Purpose |
| --- | --- | --- |
| `/login` | Public | Organization login |
| `/register` | Public | Organization registration |
| `/` | Organization | Dashboard |
| `/events` | Organization | Event list |
| `/events/new` | Organization | Create event |
| `/events/:id/edit` | Organization | Edit event |
| `/events/:id/manage` | Organization | Forms, tickets, participants and event status |
| `/events/:id/builder` | Organization | Landing page builder |
| `/event/:slug` | Public | Published event and participant registration |
| `/admin` | Separate admin login | Platform administration |

## 10. User Workflow

### Organizer

1. Open `/register` and create an organization account with a valid logo.
2. Log in and open the dashboard.
3. Create an event with its basic information and optional media.
4. Open the landing page builder, select a template, customize content and save the heading and layout.
5. Open Manage Event, configure registration fields and retain a required email field.
6. Configure ticket categories, event capacity and a valid registration window; save changes.
7. Publish the event and share its public `/event/:slug` URL.
8. Monitor registrations, search or filter participants and export CSV.
9. Close registrations, unpublish or cancel the event when necessary.

### Participant

1. Open a published event URL without organizer authentication.
2. Review event information and choose an available ticket category.
3. Complete the dynamic registration form during the registration window.
4. Submit and receive a unique registration ID if the operation succeeds.
5. Receive a confirmation email if SMTP is configured and delivery succeeds.

### Administrator

1. Open `/admin` and authenticate using configured credentials.
2. Review organizations, events and registration totals.
3. Activate/deactivate an organization or take down an event when required.

### Suggested demo data

Create your own test organization; these are examples, not pre-seeded accounts:

| Field | Example |
| --- | --- |
| Organization | Demo Organization |
| Email | demo@example.com |
| Phone | 9876543210 |
| Password | DemoPass123! (local testing only) |
| Logo | Any suitable JPG, PNG or WEBP image under 5 MB |
| Event | Developer Conference |
| Ticket | General, quantity 100 |
| Registration window | Select dates surrounding your actual demo time |

## 11. REST API Documentation

Base URL: `http://localhost:5001/api`.

Protected organization endpoints require `Authorization: Bearer <organization-token>`. Protected admin endpoints require a separate admin token. Send JSON with `Content-Type: application/json` except for multipart upload requests. IDs represent MongoDB ObjectIds unless otherwise stated.

### Health and authentication

| Method | Endpoint | Access | Request / purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | HTTP health response |
| POST | `/auth/register` | Public | Multipart: name, email, phone, password, description, logo |
| POST | `/auth/login` | Public | JSON: email, password |
| GET | `/auth/me` | Organization | Current organization profile |

### Event management

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/events/dashboard` | Organization dashboard statistics |
| GET | `/events` | List owned events |
| POST | `/events` | Create event; multipart supports `logo` and `banner` |
| GET | `/events/:id` | Retrieve owned event |
| PATCH | `/events/:id` | Update event details, media or status |
| DELETE | `/events/:id` | Delete event and its registrations transactionally |

All endpoints in this table require organization authentication.

### Landing page, registration form and tickets

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/events/:id/landing-page` | Retrieve landing page draft |
| PUT | `/events/:id/landing-page` | Save template, content, theme, sections and images |
| POST | `/events/:id/landing-page/images` | Upload a single multipart field named `image` |
| PATCH | `/events/:id/landing-page/publish` | Validate and publish landing page |
| PUT | `/events/:id/form-fields` | Save array of dynamic field definitions |
| PUT | `/events/:id/tickets` | Save categories, capacity and registration dates |
| GET | `/events/:id/participants` | Retrieve event and participant records |

All endpoints in this table require organization authentication and event ownership.

### Public event endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/events/public/:slug` | Retrieve published or closed event from active organization |
| POST | `/events/public/:slug/register` | Register participant with ticket ID and answers |

### Administrator endpoints

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/admin/login` | Public | Authenticate admin using email and password |
| GET | `/admin` | Admin | List organizations/events and registration count |
| PATCH | `/admin/organizations/:id` | Admin | Set `isActive` boolean |
| PATCH | `/admin/events/:id/takedown` | Admin | Cancel and mark an event as moderated |

### Request examples

**Organization login — POST `/auth/login`**

```json
{
  "email": "demo@example.com",
  "password": "DemoPass123!"
}
```

Successful login returns a token and organization details:

```json
{
  "token": "<JWT>",
  "organization": {
    "id": "<organization-id>",
    "name": "Demo Organization",
    "email": "demo@example.com"
  }
}
```

**Create event — POST `/events`**

Send `multipart/form-data`. Example fields: `name=Developer Conference`, `mode=offline`, `venue=Conference Hall`, `date=<YYYY-MM-DD>`, `startTime=10:00`, `endTime=16:00`, `contactEmail=demo@example.com`, plus optional `logo` and `banner` files. Event name is required by the backend. New events start as drafts with a General ticket (quantity 100) and Full name, Email and optional Phone fields.

**Save landing page — PUT `/events/:id/landing-page`**

```json
{
  "template": "modern",
  "heading": "Developer Conference",
  "subheading": "Learn, connect and build",
  "description": "A conference for developers.",
  "highlights": ["Technical sessions", "Networking"],
  "theme": {
    "primaryColor": "#4f46e5",
    "backgroundColor": "#ffffff",
    "textColor": "#0f172a",
    "font": "inter"
  },
  "sections": [
    {"type": "about", "title": "About the Event", "content": "Join us for a day of learning.", "enabled": true}
  ],
  "images": []
}
```

**Save fields — PUT `/events/:id/form-fields`**

```json
{
  "fields": [
    {"label": "Full name", "name": "fullName", "type": "text", "required": true, "minLength": 2},
    {"label": "Email", "name": "email", "type": "email", "required": true},
    {"label": "Track", "name": "track", "type": "select", "required": true, "options": ["Frontend", "Backend"]}
  ]
}
```

**Save tickets — PUT `/events/:id/tickets`**

```json
{
  "tickets": [
    {"name": "General", "quantity": 100, "description": "General admission"},
    {"name": "VIP", "quantity": 20, "description": "VIP admission"}
  ],
  "maxRegistrations": 120,
  "registrationStart": "2030-01-01T09:00:00.000Z",
  "registrationEnd": "2030-01-31T17:00:00.000Z"
}
```

Dates above are illustrative; use a window appropriate for your event. Preserve existing ticket `_id` values when updating categories, particularly when they have registrations.

**Publish or change status — PATCH `/events/:id`**

```json
{"status": "published"}
```

Other status values are `draft`, `closed` and `cancelled`. Publishing through `/events/:id/landing-page/publish` is also supported.

**Participant registration — POST `/events/public/:slug/register`**

```json
{
  "ticketId": "<actual-ticket-object-id>",
  "answers": {
    "fullName": "Demo Participant",
    "email": "participant@example.com",
    "track": "Frontend"
  }
}
```

Use the actual category `_id` from the public event response. Answer keys must match the configured form field names. Successful response (HTTP 201):

```json
{
  "message": "Registration successful",
  "registrationId": "EVT-<UUID>",
  "eventName": "Developer Conference",
  "ticketName": "General",
  "emailSent": false
}
```

`emailSent` depends on SMTP configuration and successful delivery.

**Admin organization status — PATCH `/admin/organizations/:id`**

```json
{"isActive": false}
```

### HTTP response codes

| Code | Meaning |
| --- | --- |
| 200 | Successful retrieval/update |
| 201 | Successful creation, upload or registration |
| 400 | Invalid input or configuration |
| 401 | Missing/invalid authentication or invalid credentials |
| 403 | Deactivated login or prohibited moderated event operation |
| 404 | Event, organization or resource unavailable |
| 409 | Duplicate record, exhausted capacity or optimistic concurrency conflict |
| 500 | Internal server error |

Most errors return a JSON `message`; some admin not-found responses use Express `sendStatus`. This API does not use a uniform success-response envelope.

## 12. Database Design

```mermaid
erDiagram
    ORGANIZATION ||--o{ EVENT : owns
    ORGANIZATION ||--o{ REGISTRATION : receives
    EVENT ||--o{ REGISTRATION : contains
    ORGANIZATION {
        ObjectId _id PK
        string name
        string email UK
        string phone
        string password
        boolean isActive
    }
    EVENT {
        ObjectId _id PK
        ObjectId organization FK
        string name
        string slug UK
        string status
        date registrationStart
        date registrationEnd
        number maxRegistrations
        object landingPage
        object publishedPage
        array formFields
        array tickets
    }
    REGISTRATION {
        ObjectId _id PK
        ObjectId event FK
        ObjectId organization FK
        ObjectId ticket
        string registrationId UK
        map participant
    }
```

### Organization collection

Stores account identity, unique normalized email, phone, bcrypt password hash, logo URL/public ID, description, activation flag and timestamps. The password field is excluded from normal queries.

### Event collection

Stores organization reference, unique slug, event details and media, moderation flag, lifecycle status, registration window and event-wide capacity. Embedded structures include landing page configuration, published snapshot, form field definitions and ticket categories. Ticket subdocuments contain `_id`, name, quantity, registered count and description. The schema enables optimistic concurrency and timestamps.

### Registration collection

Stores references to the event and organization, ticket subdocument ID, unique `EVT-` registration ID, dynamic answers in the `participant` map and timestamps. Event and organization references are indexed.

This design keeps event-specific configuration with its owning event while storing individual registrations separately. There is no separate participant account, ticket collection or administrator collection in the current implementation.

## 13. Implementation Details

### Authentication

Organization registration uses bcrypt with 12 salt rounds. Login verifies the password and active account flag before signing an organization JWT valid for seven days. The frontend Axios interceptor reads `event_token` from local storage and supplies a Bearer token. Protected routes verify the JWT and retrieve an active organization from MongoDB. Administrator tokens expire after two hours and are verified using a separate role and `platform-admin` audience.

### Upload processing

Multer runs before the controller. It validates the reported MIME type (JPEG, PNG or WEBP) and limits each image to 5 MiB. With Cloudinary enabled, the storage adapter uploads to the `logos` folder. Otherwise disk storage generates UUID filenames in `uploads/`, served through `/uploads` by Express.

The controller does **not** upload the image again. It reads `req.file` or `req.files` and constructs the stored URL and public ID/filename. Cloudinary paths already containing an HTTP(S) URL are used directly. For local paths, `PUBLIC_API_URL` is combined with `/uploads/<filename>`.

### Landing page lifecycle

| Status | Public page | Registration |
| --- | --- | --- |
| `draft` | Hidden | Blocked |
| `published` | Visible | Allowed only when window, capacity and validation permit |
| `closed` | Visible | Blocked |
| `cancelled` | Hidden | Blocked |

Inactive organizations and moderated events are not publicly available. Publishing requires a saved nonempty heading, configured registration dates and event limit, at least one ticket category and a required email field. Published landing content is copied into `publishedPage`; subsequent draft changes require republishing to update that content. Form and ticket changes, and other live event details, are not part of this frozen landing-page snapshot.

### Dynamic form rules

A maximum of 50 fields may be configured. Names must be unique, start with a letter, and contain only letters, digits or underscores (maximum 64 characters). Labels are limited to 120 characters. Choice fields require unique nonempty options (up to 50). Length rules must be valid nonnegative integers within the configured bounds; numeric minimums cannot exceed maximums. The backend checks submitted answers against saved definitions, normalizes supported values and discards unknown keys.

### Capacity and transaction handling

```mermaid
flowchart TD
    A[Registration request] --> B[Start MongoDB transaction]
    B --> C[Check event status and active organization]
    C --> D[Check registration window and ticket ID]
    D --> E[Check ticket and overall capacity]
    E --> F[Validate submitted answers]
    F --> G[Create unique registration record]
    G --> H[Increment ticket registered count]
    H --> I[Commit transaction]
    I --> J[Attempt optional confirmation email]
    J --> K[Return HTTP 201 and registration ID]
```

Invalid requests abort the transaction. Ticket quantity cannot be reduced below its registered count; categories with existing registrations cannot be removed. The event limit cannot be lower than total existing registrations. Between one and 50 ticket categories are supported. Event deletion also uses a transaction to remove associated registrations. Optimistic concurrency provides additional conflict detection for event edits. Concurrency behavior should be integration-tested under realistic load.

### Email confirmation

Nodemailer sends a plain-text confirmation containing event name and registration ID after the database transaction commits. Missing SMTP configuration or email delivery failure does not roll back a successful registration. The API returns `emailSent` to indicate whether the email attempt succeeded.

### CSV export

The organizer's authenticated participants endpoint supplies the records. Filtering and CSV generation happen in the browser; there is no separate server-side CSV endpoint. Treat exported participant details as personal data and share only with authorized recipients.

## 14. Security and Validation

Implemented controls include:

- bcrypt password hashing; minimum eight-character organization passwords.
- JWT verification and organization activation checks on protected routes.
- Organization-scoped event and participant queries.
- Separate role/audience verification for administrator access.
- CORS restricted to configured client origin and 2 MB JSON body limit.
- Upload MIME allowlist and per-file size limit.
- Email/phone validation, dynamic field validation and ticket availability checks.
- Unique indexes for organization email, event slug and registration ID.
- Centralized error middleware, including duplicate and version conflict handling.
- `X-Content-Type-Options: nosniff` on locally served uploads.

These measures are not a full production security audit. JWTs in local storage are exposed to successful XSS attacks, MIME metadata can be spoofed, and uploads are publicly served. Production use should add rate limits, content inspection, stronger request schemas, secure token lifecycle management, dependency audits and privacy safeguards.

## 15. Testing

### Automated validation tests

From `backend/`:

```bash
npm test
```

The supplied `test/validation.test.js` contains eight tests for:

1. Normalization of valid answers and removal of unknown keys.
2. Invalid email rejection.
3. Invalid phone rejection.
4. Number below minimum rejection.
5. Empty required checkbox rejection.
6. Unsupported checkbox option rejection.
7. Invalid calendar date rejection.
8. Text shorter than minimum length rejection.

**Verification result:** all eight tests passed when the supplied validation module and test file were executed using Node.js in the README preparation environment. This does not establish end-to-end application correctness.

### Manual acceptance checklist

- [ ] Register an organization with a valid logo; reject duplicate email and invalid passwords.
- [ ] Log in and verify a protected route rejects missing or invalid authentication.
- [ ] Create, edit and list events; verify another organization cannot access them.
- [ ] Save both landing page templates and preview uploaded images and section ordering.
- [ ] Configure custom fields, ticket categories, event capacity and registration dates.
- [ ] Publish and open the public event in a private browser window.
- [ ] Submit valid and invalid participant answers.
- [ ] Verify closed, expired and full registrations are blocked.
- [ ] Test simultaneous submissions against the last available seat.
- [ ] Verify participant filtering and CSV export.
- [ ] Confirm SMTP email delivery if enabled.
- [ ] Verify unpublished/cancelled events are hidden; closed events remain readable.
- [ ] Verify administrator activation and event takedown restrictions.
- [ ] Delete an event and verify related registrations are deleted.
- [ ] Verify mobile and desktop layouts and run the frontend production build.

Full browser, database, Cloudinary, SMTP and concurrency integration testing was not performed during README preparation.

## 16. Troubleshooting

| Issue | Suggested resolution |
| --- | --- |
| Frontend cannot contact backend | Confirm both processes are running; check `VITE_API_URL` and `PORT`. |
| CORS error | Match `CLIENT_URL` to the exact frontend origin, including port. |
| MongoDB connection failure | Verify URI, credentials, database network access and replica set status. |
| Transaction error on registration/deletion | Use a replica set or Atlas instead of standalone MongoDB. |
| Images fail to load locally | Set `PUBLIC_API_URL=http://localhost:5001` explicitly and start the backend from its directory. The event controller otherwise falls back to port 5000. |
| Invalid image upload | Use JPG/JPEG, PNG or WEBP under the size limit and the correct multipart field name. |
| npm Cloudinary peer conflict | Try `npm install --legacy-peer-deps` and check dependency compatibility. |
| Vite native dependency error | Remove copied `node_modules` and reinstall for your own OS. |
| Unable to publish | Save heading, ticket categories, event capacity, registration dates and required email field first. |
| No seats remaining | Check both category quantity and overall event capacity. |
| Email not sent | Verify SMTP host, port, user, password and authorized sender. Registration may still succeed. |
| Admin login rejected | Set correct `ADMIN_EMAIL` and bcrypt `ADMIN_PASSWORD_HASH`, then restart backend. |
| Event changed; reload and retry | Refresh event data and retry after an optimistic concurrency conflict. |

## 17. Deployment Guidelines

The project can be deployed as a static Vite frontend and a separately hosted Node.js API with MongoDB Atlas or another replica-set deployment. Deployment is not included or verified in the supplied project.

1. Configure a production MongoDB database and private backend environment variables.
2. Install backend dependencies and start with `npm start`.
3. Set the production frontend's `VITE_API_URL` to the API origin plus `/api` before building.
4. Run `npm install` and `npm run build` in `frontend/`; deploy the generated `dist/` directory.
5. Configure the frontend host to serve `index.html` for client-side routes such as `/event/:slug`.
6. Set backend `CLIENT_URL` to the deployed frontend origin and `PUBLIC_API_URL` to the deployed backend origin.
7. Use persistent storage for local images or configure Cloudinary; temporary hosting filesystems can lose uploads.
8. Use HTTPS, restrict database network access, configure monitoring and test the complete production workflow.

Never expose production credentials in the repository or frontend bundle. The project does not include provider-specific deployment configuration, a deployed URL or a verified live demo.

## 18. Limitations and Future Enhancements

### Current limitations

- Tickets are free; payment gateway integration is not implemented.
- No QR tickets, check-in workflow or participant file upload.
- No registration-over-time analytics chart.
- No public reporting workflow for moderation.
- No automated cleanup of unused uploaded images.
- Participant listing/export currently loads records without server-side pagination.
- No automated end-to-end or concurrency tests; deployment and external integrations remain unverified.
- Local images require correct `PUBLIC_API_URL` because fallback ports differ between controllers.

### Possible future enhancements

- Paid tickets with verified payment processing and refund handling.
- QR-based digital tickets, attendance scanning and downloadable certificates.
- Event analytics, charts and reporting.
- Email reminders and notification management.
- Password reset, email verification and expanded account permissions.
- Pagination, server-side exports, audit logs and media lifecycle management.
- Rate limiting, more comprehensive input validation and automated integration tests.
- CI/CD pipelines and containerized deployment.

## 19. Conclusion

Evently provides an end-to-end foundation for organization-based event management, customizable event publishing, dynamic participant registration and platform moderation. Its modular React and Express architecture separates presentation, authentication, business logic and persistence. MongoDB's flexible document model supports event-specific configuration, while transactions coordinate capacity changes with participant registrations.

## 20. Project Information

- **Project:** Evently – Event Management & Registration Platform
- **Type:** Full-stack MERN assignment
- **Application version:** 1.0.0 (backend and frontend package metadata)
- **License:** No explicit license file was present in the supplied archive.

---

Built with React, Node.js, Express and MongoDB.
