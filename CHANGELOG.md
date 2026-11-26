# Changelog

## 1.1.0 · 27 Nov 2026

- Renamed to FiveClose Partner API.
- Permissions per key, ticked by the person: `falls`, `plans`, `status` (keys made under 1.0.0 keep "I'm OK" only).
- `POST /api/v1/fall`: report a fall; the circle is alerted on notification, email and WhatsApp after 10 minutes.
- `POST /api/v1/back-by`, `POST /api/v1/away`: back-by times and trip mode.
- `GET /api/v1/status`: last sign of life, open check-on, waiting fall, back-by, trip, and `today` (quiet days).
- Quiet days: FiveClose learns each person's usual day from every sign of life, including your I'm OK calls.
- `GET /api/v1/key` also returns `scopes`.
- New error codes `not_allowed` (403) and `no_circle` (409). The rate limit counts all endpoints together.

## 1.0.0 · 27 Nov 2026

- First release: `POST /api/v1/ok` and `GET /api/v1/key`, keys made by the person in FiveClose under
  Connected devices and services, 60 signals per key per hour.
