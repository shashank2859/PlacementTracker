# PlaceTrack frontend

The PlaceTrack frontend is a React application built with Vite, Tailwind CSS v4,
React Router, Axios, and Lucide icons. It provides student registration and
sign-in, role-protected workspaces, student placement workflows, and recruiter
read views.

## Run locally

Requirements: Node.js and the PlaceTrack Spring Boot API with PostgreSQL
configured and running.

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Open the Vite URL at `http://localhost:5173`. The backend CORS configuration
allows this origin. Set `VITE_API_BASE_URL` in `.env` if the API is hosted at a
different base URL; the default is `http://localhost:8080/api/v1`.

## Authentication and API

- Student registration posts `email`, `password`, `fullName`, `usn`, and
  `branch` to `POST /auth/register`. Branch values are `CSE`, `ISE`, `ECE`,
  `EEE`, `ME`, `CE`, `AIML`, and `DS`.
- Sign-in posts `email` and `password` to `POST /auth/login`.
- Both endpoints return `token`, `tokenType`, `expiresIn`, and `user`. The JWT
  is stored in browser session storage and sent as a Bearer token.
- On reload, the frontend restores the current user from `GET /auth/me`.
- Student profile reads and updates use `GET /students/me` and
  `PUT /students/me`. Resume actions use `POST /students/me/resume`,
  `GET /students/me/resume`, and `DELETE /students/me/resume`; the API accepts
  a PDF up to 2 MB.
- Student drive discovery and applications use `GET /students/me/drives`,
  `GET /students/me/drives/{driveId}`,
  `GET /students/me/drives/{driveId}/eligibility`, and
  `POST /students/me/drives/{driveId}/applications`. Application history and
  details use `GET /students/me/applications` and
  `GET /students/me/applications/{applicationId}`.
- Recruiter reads use `GET /recruiter/me`, `GET /recruiter/drives`,
  `GET /recruiter/drives/{driveId}`,
  `GET /recruiter/drives/{driveId}/applications`, and
  `GET /recruiter/applications/{applicationId}`. The dashboard aggregates
  applicants from the per-drive endpoint.
- The recruiter API currently has no company/drive write endpoints, applicant
  status mutation endpoint, or resume download endpoint. Admin company/drive
  writes are role-protected and are not called from recruiter pages. Student
  profile APIs do not include skills or a placement activity timeline.
- Administrators' dashboard reads `GET /admin/dashboard` (student, company,
  recruiter, total-drive and open-drive counts). Admin management uses
  `GET /admin/students` with its supported search filters and
  `GET /admin/students/{id}`; `GET|POST /admin/companies`,
  `GET|PUT|DELETE /admin/companies/{id}`; `GET|POST /admin/recruiters`,
  `GET|PUT|DELETE /admin/recruiters/{id}`; and
  `GET|POST /admin/drives`, `GET|PUT|DELETE /admin/drives/{id}`,
  `POST /admin/drives/{id}/open`, and `POST /admin/drives/{id}/close`.
  Admin routes are also role-protected in the frontend; the backend requires
  the ADMIN role for `/admin/**`.
- Admin student, recruiter, company, and drive listing APIs currently return
  full lists, so directory pagination is client-side. Students are read-only
  for administrators. Company registration is direct and the API has no
  approval queue or reactivation operation. Recruiter accounts support
  enabled/disabled updates and deactivation, but have no separate approval
  workflow. Inactive drives cannot be reopened.
- The backend has no admin application statistics, placement statistics,
  recent activity, chart data, or placement-record entity/endpoints. The
  frontend reports these gaps rather than presenting fabricated data.

## Checks

```powershell
npm run lint
npm run build
```
