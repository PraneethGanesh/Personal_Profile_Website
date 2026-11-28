# Deploy the React portfolio

The frontend and contact backend have separate runtimes:

`Visitor → React site → HTTPS Spring Boot API → Kafka → worker → SMTP inbox`

Deploying the static frontend does not start the backend. The API, broker, and worker need independent hosting to accept messages after your laptop shuts down.

## Local verification

With Docker Desktop running Linux containers:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
docker compose up --build -d
npm.cmd start
```

Visit http://localhost:4200 and the Mailpit inbox at http://localhost:8025. Mailpit captures messages locally. For the automated queue and delivery check, run `pwsh -File scripts/verify-contact.ps1` in PowerShell 7. This checks API validation, pauses the worker, queues a message, and verifies delivery after restarting it.

## Host the backend

Use a host supporting continuously running API and worker processes and persistent Kafka storage, or a separately hosted broker. The shared `backend/Dockerfile` uses different runtime arguments:

- API: `--spring.profiles.active=api`
- Worker: `--spring.profiles.active=worker`

Configure the variables listed in `.env.example` on the backend host. Update `KAFKA_BOOTSTRAP_SERVERS` to the reachable broker address. An authenticated hosted broker also needs its TLS/SASL configuration; the local Compose broker uses plaintext on its private network.

Set `CONTACT_ALLOWED_ORIGINS` to exact frontend origins separated by commas, with no paths, trailing slashes, or wildcard preview domains. Development retains port 4200 for compatibility with existing local settings.

The limiter uses direct remote IP addresses and ignores forwarded headers. Behind a hosting proxy, configure trusted proxy handling or enforce per-client limits at the edge to avoid a shared limit. Do not blindly trust arbitrary forwarded headers.

## Configure email

Set SMTP credentials in backend host secrets or the ignored local `.env`. For Gmail accounts supporting app passwords, enable 2-Step Verification and create an app password. Use your SMTP provider's settings:

```dotenv
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-account@gmail.com
MAIL_PASSWORD=your-app-password
MAIL_FROM=your-account@gmail.com
MAIL_TO=your-recipient@gmail.com
MAIL_SMTP_AUTH=true
MAIL_STARTTLS=true
```

`MAIL_FROM` must equal `MAIL_USERNAME` when SMTP authentication is enabled. After changing local settings, run `docker compose up -d --force-recreate worker`. Never put SMTP credentials in React code, `public`, or frontend build variables.

## Deploy the frontend

Import the project directory containing `package.json` and `vercel.json`. The Vercel configuration selects Vite, `npm run build`, and output directory `dist`.

Set the public **build environment variable** `CONTACT_API_URL=https://your-backend.example.com` to enable message delivery. Use the origin without `/api/contact`; set it for each desired deployment environment and rebuild after changing it. Leave it unset to show the portfolio with disabled contact controls and an availability notice.

Production requires a public HTTPS origin and rejects credentials, paths, queries, fragments, and localhost URLs. Vite reads only this explicitly selected public setting from environment files; email credentials are not exposed. `npm start` and `build:local` target `http://localhost:8080`.

For another static host, upload the contents of `dist`. Use `npm run build:subpath` when relative asset URLs are required. Preserve filename casing and the public asset directories.

## Verify the deployed flow

Submit from the deployed domain and check that the browser requests the hosted HTTPS API, receives `202` with a submission ID, and clears the form. Confirm an email with that submission ID in the actual inbox, including spam. Check submission from another visitor network through the hosting proxy. A `202` means queued; frontend tests and Mailpit checks do not verify real inbox delivery.
