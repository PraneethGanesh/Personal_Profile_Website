# Praneeth Ganesh | Personal Portfolio

A responsive personal portfolio built with **React, TypeScript, and Vite**, showcasing my software engineering experience, projects, skills, research, and certifications. A separate Spring Boot and Kafka backend handles contact messages and email notifications.

## Features

- Professional profile, education, work experience, and research highlights.
- Searchable projects with category filters and expandable details.
- Skill summaries and certificate previews with links to the original files.
- Light, dark, and system themes with saved preferences.
- Responsive navigation, active-section highlighting, reading progress, and back-to-top control.
- Accessible form validation, submission feedback, and reduced-motion support.
- Contact messages queued through Kafka and processed by a separate email worker.

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, CSS, Boxicons |
| Backend | Java, Spring Boot |
| Messaging and email | Apache Kafka, SMTP, Mailpit for local testing |
| Local services | Docker Compose |
| Frontend tests | Node.js test runner, jsdom, React DOM |
| Frontend hosting | Vercel or another static host |

## Run locally

Requires Node.js **20.19+ within version 20**, **22.12+ within version 22**, or **24+**, with npm installed.

```powershell
npm.cmd install
npm.cmd start
```

Open http://127.0.0.1:4200. On macOS or Linux, use `npm` instead of `npm.cmd`. On Windows, `npm.cmd` also works when PowerShell blocks `npm.ps1`.

The frontend runs independently. To send contact messages locally, start the backend services as described below.

## Available commands

| Command | Purpose |
| --- | --- |
| `npm start` / `npm run dev` | Start the development server on port 4200 |
| `npm run typecheck` | Check TypeScript without creating a bundle |
| `npm test` | Run all frontend and configuration tests |
| `npm run test:contact` | Run contact form and API configuration tests |
| `npm run build` | Check TypeScript and create a production build in `dist/` |
| `npm run build:subpath` | Build with relative asset URLs for subfolder hosting |
| `npm run build:local` | Build using the local development API |
| `npm run watch` | Rebuild a development bundle when files change |
| `npm run preview` | Serve the built site locally on port 4200 |

## Build and verify

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

Stop the development server before running preview because both use port 4200. Frontend tests use mocked API requests; they do not verify live email delivery.

## Contact form configuration

The contact flow is:

```text
React form → Spring Boot API → Kafka → Email worker → SMTP inbox
```

Development uses `http://localhost:8080`. To start the local services, install Docker Desktop with Linux containers, then run:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
docker compose up --build -d
```

With the default Mailpit configuration, inspect captured messages at http://localhost:8025. See [the contact flow guide](docs/contact-form.md) for backend tests and delivery behavior.

Production contact submissions are disabled until the backend's public HTTPS origin is configured:

```powershell
$env:CONTACT_API_URL = 'https://your-real-backend.example.com'
npm.cmd run build
```

Use only the backend origin, without `/api/contact`. Missing configuration keeps the form visible with disabled controls and an availability notice. Invalid production URLs fail the build. Configure SMTP credentials only on the backend; never put them in frontend source or public assets.

The form clears only after a `202 Accepted` response. Failed requests retain the message for retry. Acceptance confirms that the message was queued; inbox delivery happens separately.

## Edit the portfolio

- `index.html`: page metadata and the visible initial profile overview shown before React starts.
- `src/main.tsx`: React entry point and global style imports.
- `src/App.tsx`: page composition.
- `src/components/`: Header, Home, About, Experience, Projects, Skills, Certificates, Contact, and Footer.
- `src/data/`: editable project, experience, and skill collections.
- `src/hooks/`: theme preferences, rotating role text, and expansion state.
- `src/styles.css`: the existing responsive light/dark theme and accessibility styles.
- `public/`: original photos, certificate files, and favicons.
- `vite.config.js`: React build and public contact API configuration.
- `backend/` and `compose.yaml`: Spring Boot API, Kafka, email worker, and local Mailpit inbox.

To update project cards, edit `src/data/projects.ts`. Work experience and skills live in `src/data/experience.ts` and `src/data/skills.ts`. Edit profile text and certificate cards in the corresponding React components. Add photos and certificate files under `public/` and preserve filename casing in links.

Keep the metadata and initial profile overview in `index.html` aligned with the React content. React replaces that overview when it starts; the app uses client rendering.

## Deployment

Vercel is configured through `vercel.json` to use **Vite**, run `npm run build`, and publish `dist/`. For another static host, upload the contents of `dist/`. Use `npm run build:subpath` when hosting under a repository path.

Host the contact API, Kafka, and email worker separately. Set `CONTACT_API_URL` before building the frontend and configure the backend's allowed origins for your deployed domain. See [the deployment guide](docs/deployment.md) for the full setup and verification steps.

## Web Analytics

Vercel Web Analytics is mounted once in `src/App.tsx` using `@vercel/analytics/react`. Enable Web Analytics for the project in the Vercel dashboard, deploy the latest changes, and visit the deployed site to start collecting page views. If data does not appear, check for content blockers. See [Vercel's setup guide](https://vercel.com/docs/analytics/quickstart).
