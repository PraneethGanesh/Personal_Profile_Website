# Contact form and notification backend

`React contact form → Spring Boot API → Kafka → email worker → fixed SMTP inbox`

The React form uses controlled inputs, accessible validation, a character count, pending state, and native fetch. It sends the same `{ name, email, message }` payload to `POST /api/contact`. Only `202` clears the form. Other responses, network failures, and the 20-second timeout retain input for retry. Pending requests block resubmission and clearing; unmounting aborts the request.

Development targets `http://localhost:8080`. Vite's production configuration validates `CONTACT_API_URL` with `scripts/configure-contact.mjs` and injects only the public origin. With no origin, the form remains visible and disabled. No generated environment file is required. See [deployment](deployment.md) for local startup, SMTP, and hosting instructions.

## Configuration

| Variable | Purpose |
| --- | --- |
| `CONTACT_API_URL` | Public frontend build setting: hosted backend HTTPS origin |
| `CONTACT_ALLOWED_ORIGINS` | Exact API CORS origins; defaults include localhost and 127.0.0.1 on port 4200 |
| `MAIL_HOST`, `MAIL_PORT` | Mailpit defaults locally; your provider's SMTP address when hosted |
| `MAIL_USERNAME`, `MAIL_PASSWORD` | Backend SMTP credentials |
| `MAIL_FROM`, `MAIL_TO` | Fixed sender and recipient; authenticated sender must match the username |
| `MAIL_SMTP_AUTH`, `MAIL_STARTTLS` | Both false for local Mailpit; both true for Gmail |
| `CONTACT_RATE_LIMIT` | Requests per remote IP per minute, default 5 |
| `CONTACT_MAIL_RETRIES` | Retries after the initial SMTP attempt, default 3 |
| `CONTACT_MAIL_RETRY_DELAY_MS` | Retry delay, default 2000 ms |
| `KAFKA_BOOTSTRAP_SERVERS` | Compose uses `kafka:9092`; external JVMs use `localhost:9092` |
| `KAFKA_CONTACT_TOPIC` | Default `portfolio.contact.submitted.v1`; dead-letter topic appends `.DLT` |
| `KAFKA_GROUP_ID` | Default `portfolio-contact-mail-v1`; preserve across restarts |
| `PORT` | API container port, default 8080 |

## Verification

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
mvn.cmd -f backend/pom.xml test
# Requires the Mailpit Compose stack and PowerShell 7:
pwsh -File scripts/verify-contact.ps1
```

React tests use a DOM environment and mocked fetch to cover validation, pending guards, payloads, exact 202 acceptance, failure/retry behavior, disabled contact controls, and request cleanup. The remaining frontend tests cover configuration, filtering, expansion, themes, and navigation.

Backend integration tests use embedded Kafka and a loopback SMTP receiver. They exercise request validation, body limits, CORS, rate limits, broker acknowledgment and failures, queued delivery, and SMTP retry/dead-letter behavior. The Compose script also exercises stopping and restarting a separate worker container. These checks require their corresponding runtime; frontend tests alone do not verify the live backend or actual inbox delivery.

## Delivery behavior

The API validates a trimmed name (1–120 characters), email (up to 254), and message (1–5000). Name and email reject CR/LF. Bodies are capped at 32 KiB. Invalid requests return 400, oversized bodies 413, rate limiting 429 with `Retry-After: 60`, and unconfirmed broker acceptance 503. CORS allows configured exact origins only.

Each event includes a UUID submission ID, timestamp, event type, schema version, and visitor fields. The producer uses `acks=all` and idempotence. `202` confirms Kafka acknowledgment, not delivery.

The worker uses a fixed recipient and sender, with the visitor's email as `Reply-To`. Offsets commit after SMTP acceptance. Transient failures retry a bounded number of times before publishing to `.DLT`; authentication failures and malformed events go directly there. Recovery commits after successful dead-letter publication. Failed dead-letter publication leaves the event uncommitted.

A crash after SMTP acceptance but before the offset commit can send duplicate email. An API timeout may also occur after Kafka accepted the message, so retrying can produce another submission. IDs support correlation; SMTP acceptance does not prove inbox placement. Fix the underlying failure before deliberately replaying dead-letter records, which contain visitor data.

Rate limiting is in-memory, per API instance, and resets on restart. Forwarded-IP headers are ignored. Trusted proxy handling and distributed limits need configuration appropriate to the selected host.
