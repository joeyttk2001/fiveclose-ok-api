# FiveClose I'm OK API

Let your device or app tell [FiveClose](https://fiveclose.com) that someone is OK.

FiveClose is a safety circle: a person picks up to five people who are told if they go quiet for too long. Pressing
**I'm OK** in the app restarts that timer. This API lets a watch, a home sensor, a pill box, a care provider's daily
call or any other service send the same signal on the person's behalf, so their circle isn't worried for nothing.

```
POST https://fiveclose.com/api/v1/ok
Authorization: Bearer fco_…
```

That's the whole API: one call, one key per person, no sign-up.

- [How it works](#how-it-works)
- [Quick start](#quick-start)
- [Getting a key](#getting-a-key)
- [Endpoints](#endpoints)
- [Errors](#errors)
- [Limits](#limits)
- [When to send a signal](#when-to-send-a-signal)
- [Security and privacy](#security-and-privacy)
- [Testing](#testing)
- [Examples](#examples) · [OpenAPI spec](openapi.yaml) · [Changelog](CHANGELOG.md)

## How it works

1. The person opens FiveClose → **You** → **Safety** → **More safety settings** → **Connected devices and services**,
   types a name for your service (for example "Acme watch") and taps **Make a key**.
2. They copy the key (it is shown once) and paste it into your app's settings, or your app reads it from a QR code or
   a paste field.
3. Whenever your service sees that the person is fine, your **server** calls `POST /api/v1/ok` with that key.
4. FiveClose treats it exactly like the person pressing **I'm OK**: every friend's timer restarts and any pending
   "haven't heard from them" warning is cleared. Their friends see them as checked in.

The key is the person's consent. They can see when each key was last used and remove it at any time; a removed key
stops working at once.

**A key can only say "I'm OK".** It cannot read the person's name, circle, location, messages or anything else, and it
can never raise an alarm. If your device stops sending, FiveClose simply falls back to its usual timer.

## Quick start

```sh
curl -X POST https://fiveclose.com/api/v1/ok \
  -H "Authorization: Bearer $FIVECLOSE_KEY"
```

```json
{ "ok": true, "at": "2026-11-26T09:15:02.481Z" }
```

No request body is needed. Anything you send in the body is ignored.

## Getting a key

Keys are made by the person, never by you: there is no partner sign-up, client id or OAuth flow.

| | |
|---|---|
| Where | FiveClose app or [fiveclose.com](https://fiveclose.com): You → Safety → More safety settings → Connected devices and services |
| Looks like | `fco_` followed by 200 to 300 URL-safe characters (`A-Z a-z 0-9 - _ .`). Treat it as opaque and allow up to 512. |
| Lasts | Until the person removes it (technically 10 years) |
| Per person | Up to 10 keys, one per device or service |

Tell your users in your own app where to make the key. Suggested wording:

> In FiveClose, go to **You → Safety → More safety settings → Connected devices and services**, name it
> "*Your product*", tap **Make a key**, then paste the key here.

Store the key like a password: on your server, encrypted at rest, never in logs, URLs or a shipped app binary.

## Endpoints

Base URL: `https://fiveclose.com`

Send the key in the `Authorization` header as a bearer token. If your platform can't set that header, use
`X-FiveClose-Key: fco_…` instead.

### `POST /api/v1/ok`

The person is OK, now.

**Response `200`**

| Field | Type | Meaning |
|---|---|---|
| `ok` | `true` | The signal was recorded. |
| `at` | string (ISO 8601) | When FiveClose recorded it (server time). |

The signal always means "OK as of now". You can't send one for a past or future time; if your device was offline,
send it when it reconnects and the person was seen recently.

### `GET /api/v1/key`

Is this key still connected? Use it when the person pastes the key, to show "Connected" or an error, without counting
as an I'm OK.

**Response `200`**

```json
{ "valid": true, "name": "Acme watch" }
```

`name` is the label the person gave the key, so you can show "Connected as Acme watch".

## Errors

Errors are JSON with a human-readable `error` and a stable `code`:

```json
{ "error": "That key isn’t connected to FiveClose. It may have been removed: ask the person to make a new one.", "code": "invalid_key" }
```

| Status | `code` | What to do |
|---|---|---|
| `401` | `invalid_key` | Key missing, mistyped or removed by the person. **Stop sending** with this key and ask the person to connect again. Don't retry. |
| `405` | `method` | Wrong HTTP method (`POST` for `/ok`, `GET` for `/key`). |
| `429` | `rate_limited` | Over the limit. Wait for `Retry-After` seconds (up to an hour). |
| `503` | `unavailable` | Try again later, with backoff. |
| `5xx` | | Try again later, with backoff (for example 1, 5, 15 minutes). |

## Limits

- **60 signals per key per hour.** A request over the limit returns `429` and is not counted.
- There is no benefit in sending more often than every few hours: one signal restarts the timer, and timers are
  measured in hours or days. A good rhythm is the first sign of activity in the morning plus at most one every
  1 to 3 hours after that.

## When to send a signal

Send a signal only when there is a real sign **from the person** that they are fine. Good examples:

- the watch was worn and the person walked, or woke up
- a motion sensor at home saw them in the kitchen in the morning
- they answered a care provider's daily phone call
- they opened the pill box, or the fridge, or switched on the kettle

Don't send it:

- on a fixed schedule with no sign from the person ("every day at 9")
- when a device merely has power or network (a charger, a router)
- when someone else did something (a carer opened the door)

A false "OK" is worse than none: it can stop their circle hearing that something is wrong. When unsure, don't send.

## Security and privacy

- **Server to server only.** Call the API from your backend. Don't put keys in a browser page or ship them inside a
  mobile app where they can be extracted. (Browsers block calls from other websites: CORS allows only FiveClose's own pages.)
- **HTTPS only.** Plain HTTP is not supported.
- **One key per person and per service.** Never share a key between people.
- **Removal is final.** A key that returns `401` will never work again. Delete it on your side.
- **What FiveClose keeps** for each key: its id, the name the person gave it, when it was made, when it was last used
  and how many times. Nothing you send in the body is stored.
- **Nothing flows back.** FiveClose never sends you data about the person.

## Testing

A staging copy of FiveClose runs at `https://fiveclose-staging.web.app`. Make a test account there, make a key in the
same place, and call `https://fiveclose-staging.web.app/api/v1/ok`. Staging keys work only on staging, and live keys
only on `fiveclose.com`.

## Examples

- [curl](examples/curl.sh)
- [Node.js](examples/node.mjs) (no dependencies, Node 18 or newer)
- [Python](examples/python.py) (standard library only)

Each sends one signal and handles the errors above.

## Support

Questions, or want to be listed as a FiveClose partner? Email info@nightingaley.com.

FiveClose is made by Nightingale Pte. Ltd., Singapore. The documentation and examples in this repository are under the
[MIT licence](LICENSE).
