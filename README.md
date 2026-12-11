# Evently — Event Management & Registration Platform

This is an update of the supplied MERN project, not a replacement starter. It retains the organization authentication, event CRUD, dashboard, and original landing builder. React/Vite/Tailwind provides reusable responsive interfaces, Express separates routing and controllers, and MongoDB supports flexible embedded section and form definitions. Bcrypt and JWT protect organization access. Nodemailer sends confirmation email when configured. Cloudinary is optional; local file storage is the default.

## Setup
Node.js 20+ and MongoDB Atlas or a local MongoDB **replica set** are required. Registration and deletion use transactions so event capacity and registration records commit together. A standalone MongoDB server will not support those operations.

For a local development database with MongoDB installed, start `mongod --dbpath <existing-data-directory> --replSet rs0 --bind_ip localhost` and then run `mongosh --eval 'rs.initiate()'` once. For Atlas, use your existing Atlas connection string instead. Never commit your credentials.

Backend (first terminal):
```
cd backend
npm install
```
Copy `.env.example` to `.env` (PowerShell: `Copy-Item .env.example .env`), set your MongoDB URI and a long random JWT secret, and run:
```
npm run dev
```
Frontend (second terminal):
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5174. Frontend environment file is optional for local defaults. If dependency installation reports a peer conflict in the original Cloudinary packages, use `npm install --legacy-peer-deps` in backend. If platform-specific frontend packages are missing, remove node_modules and reinstall on your own OS (regenerate the lockfile only if necessary).

## Demo account
No real accounts or secrets are embedded. Create a test organization from `/register` using a sample JPG/PNG logo, name `Demo Organization`, email `demo@example.com`, phone `9876543210`, and password `DemoPass123!`. These are suggested local test credentials, not pre-seeded. Do not use these credentials on a public deployment. Admin is optional: set ADMIN_EMAIL and ADMIN_PASSWORD_HASH in backend .env; generate the hash in backend with `node --input-type=module -e "import bcrypt from 'bcryptjs'; console.log(await bcrypt.hash('YOUR_UNIQUE_PASSWORD',12))"`. Open `/admin` with your chosen credentials.

## Demo flow
1. Register and log in. Create an event with name, date, media, venue and contact details.
2. Events → Build Landing Page. Set a heading, choose template, edit sections, upload images, reorder, preview and save (do not publish yet).
3. Events → Manage event → Registration form. Configure fields and save. Keep a required email field.
4. Tickets & capacity → configure categories, event limit and start/end date/time; save. Date/time inputs are interpreted in the organizer's local timezone then stored as UTC.
5. Publish from Manage event. Open the public page in a private browser and submit a free registration while the registration window is open.
6. Participants → expand a record, search, filter, export CSV. Close registration and confirm the public page remains readable but registration is blocked. Unpublish hides it.

## Data model
- Organization (1) → (many) Event; organization password hash excluded from queries by default.
- Event embeds landingPage draft and publishedPage snapshot, formFields, ticket categories, date window, and event limit; slug is unique. `__v` optimistic concurrency guards concurrent edits. Existing events remain compatible; configure dates/capacity before republishing.
- Registration references Event and Organization, records ticket subdocument ID, unique registration ID, answers map and timestamps.
- Transactions coordinate Registration insert and ticket counter increment; deleting an event and registrations is transactional too.
- Admin uses a separate role-scoped JWT and environment-configured bcrypt hash. Moderated events cannot be republished by organizers.

## API (prefix /api)
- POST /auth/register, /auth/login; GET /auth/me
- GET /events/dashboard, /events; POST /events
- GET/PATCH/DELETE /events/:id
- GET/PUT /events/:id/landing-page; POST /events/:id/landing-page/images; PATCH /events/:id/landing-page/publish
- PUT /events/:id/form-fields; PUT /events/:id/tickets; GET /events/:id/participants
- GET /events/public/:slug; POST /events/public/:slug/register
- POST /admin/login; GET /admin; PATCH /admin/organizations/:id; PATCH /admin/events/:id/takedown

## Implementation and assumptions
Core modules 1–9 have code paths, including existing organization dashboard, page templates, custom form fields, tickets, public registration, participant management and CSV. Module 10 admin is implemented. Module 11 responsive layouts and validation are included, but browser UX has not been manually verified. Bonus: two templates, desktop drag-and-drop (buttons also available), gallery, promotional video link, custom field rules and automated validation tests. The first gallery image doubles as the custom banner. Landing content is snapshotted at publish; ticket and form changes become live immediately on save. Required email is enforced for confirmation, other fields may be removed. Existing registered ticket categories cannot be removed or reduced below their count. Closing registrations leaves the page visible; cancellation hides it. SMTP must be configured for actual delivery; email failure does not undo a confirmed registration. Local image storage is publicly readable, so upload only public event/organization assets. Existing uploaded files are not garbage collected. CSV export operates on the organizer's already-authorized participant list in the browser. No payment integration.

## Tests and limitations
Run `cd backend && npm test` for eight answer-validation tests. All eight passed in the editing environment; backend JS syntax checks, backend route imports and frontend JSX parser checks passed. Full Vite build was blocked by Windows-only native dependencies in the supplied ZIP; reinstall on your platform. MongoDB, SMTP, Cloudinary and full browser workflow were not live-tested. Do not submit without local end-to-end testing. QR tickets, participant file upload, registrations-over-time chart, deployment, automated end-to-end and concurrency tests remain unimplemented. Production hardening (rate limiting, upload content inspection, audit trail, monitoring, pagination, secret rotation) remains. Admin moderation does not include a public reporting workflow. The ZIP excludes the original .git folder and environment secrets; retain your original Git repository and commit the changed source files yourself. The assignment permits AI tools but expects you to understand and explain the code.
