# Security Summary

**Reviewed Files**: 7 (`server.js`, `App.jsx`, `components.jsx`, `NotesWorkspace.jsx`, `dailyContent.js`, `index.html`, `package.json`)
**Issues Resolved**: 6 (plus 1 dependency advisory noted for follow-up)

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Open Cross-Origin Access | `server.js` | 150 | The server accepted credentialed API requests from any website origin when `APP_ORIGIN` was not set. | High | Fixed | Enforced an explicit origin check allowing only configured `APP_ORIGIN` entries or exact same-host requests, returning `403` for untrusted origins. |
| Missing OAuth Request Verification | `server.js` | 269 | The Google Calendar sign-in callback accepted authorization codes without verifying that the request originated from this browser session. | High | Fixed | Added a random one-time state token stored in an `HttpOnly; Secure; SameSite=None; Partitioned` cookie and verified it with a constant-time comparison before exchanging the code. |
| Unbounded Payloads & Missing Validation | `server.js` | 164 | All routes shared an 8 MB JSON limit and did not strictly check field types, lengths, or message roles before calling external services. | Medium | Fixed | Lowered the default JSON limit to `256kb` (`1mb` only for syllabus PDF text), validated every field's type and length, restricted conversation roles to `user`/`assistant`, and sanitized uploaded filenames. |
| Missing Rate Limiting | `server.js` | 97 | Repeated requests to AI, Plaid, and Google routes were unrestricted and could exhaust external API quotas. | Medium | Fixed | Added per-IP sliding-window rate limits with `429` responses and `Retry-After` headers across `/api/*`, with tighter limits for AI, OAuth, and Plaid routes. |
| Missing Browser Security Headers | `server.js` | 124 | Responses exposed the server framework header and lacked standard content, referrer, permissions, and caching protections. | Medium | Fixed | Disabled `X-Powered-By`, added `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, a preview-compatible `Content-Security-Policy`, HTTPS HSTS, and `Cache-Control: no-store` on all API routes. |
| Verbose Error Responses & Dynamic Env Lookup | `server.js` | 222 | Syllabus errors echoed raw internal messages and Plaid environment lookup did not restrict values to an allowlist. | Low | Fixed | Added safe generic error handlers (no stack traces or request contents logged), allowlisted Plaid environments (`sandbox`, `development`, `production`), validated the AI model name pattern, and blocked hidden dotfiles during static serving. |
| Transitive Dependency Advisory | `bun.lock` | — | `bun audit` reported 1 moderate advisory in transitive dependency `uuid@9.0.1` pulled by `googleapis` / `openai`. | Medium | Needs Follow-Up | Left dependency versions intact to avoid breaking upstream packages; upgrade `googleapis` and `openai` when they publish updated transitive ranges. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Secrets | `server.js`, `.env.example` | OpenAI, Google OAuth, and Plaid secrets load exclusively from server-side `process.env` and are never returned to the browser or written into logs. |
| Safe UI Rendering | `App.jsx`, `components.jsx`, `NotesWorkspace.jsx` | All user-entered notes, tasks, goals, and syllabus content render through React's escaped text bindings with zero raw HTML injection sinks. |
| Token Handling | `server.js` | Google OAuth and Plaid access tokens are never returned to the browser, printed to logs, or stored unencrypted. |
| Static File Serving | `server.js` | Hidden dotfiles are ignored and the SPA fallback serves only `dist/index.html` for non-API routes. |

---

## PoC Verification

### Untrusted Cross-Origin API Request

#### Summary
| Field | Value |
|---|---|
| Issue Type | Open Cross-Origin Access |
| Impact | High |
| Affected File | `server.js:150` |
| Test Scenario | `POST /api/coach` with header `Origin: https://evil.example` |

#### How It Was Fixed
Added an origin check on all `/api` routes that compares the request `Origin` against the configured `APP_ORIGIN` allowlist (or the exact same host header when unset) and rejects mismatches before reaching any route handler.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request arrives at `/api` middleware with `Origin: https://evil.example` | Enters origin verification |
| 2 | `isAllowedOrigin('https://evil.example', req)` checks allowlist and host match | Returns `false` |
| 3 | Server responds immediately with `403` JSON error | **Handled Safely** |

#### Conclusion
**Fix Verified** - Untrusted third-party websites are blocked from calling backend API routes (`403` confirmed live; same-origin `http://127.0.0.1:3000` returns `200`).

### Forged Google OAuth Callback

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing OAuth Request Verification |
| Impact | High |
| Affected File | `server.js:295` |
| Test Scenario | `GET /api/google/callback?code=fake&state=wrong` without matching state cookie |

#### How It Was Fixed
`/api/google/auth` issues a cryptographic random `state` token stored in a hardened `HttpOnly; Secure; SameSite=None; Partitioned` cookie, and `/api/google/callback` clears it and requires a constant-time match before exchanging any authorization code.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request hits `/api/google/callback?code=fake&state=wrong` | Cookie parsed, state cookie cleared |
| 2 | `safeTimingEqual('wrong', undefined)` compares query state with cookie | Returns `false` |
| 3 | Handler rejects immediately with `403` HTML notice | **Handled Safely** |

#### Conclusion
**Fix Verified** - OAuth callbacks without a matching session state cookie are rejected with `403` before any token exchange occurs.

### Oversized & Malformed Request Bodies

#### Summary
| Field | Value |
|---|---|
| Issue Type | Unbounded Payloads & Verbose Errors |
| Impact | Medium |
| Affected File | `server.js:164` |
| Test Scenario | `POST /api/coach` with invalid JSON `{bad` and with a 300 KB JSON body |

#### How It Was Fixed
Set tight per-route JSON limits (`256kb` default, `1mb` for syllabus extraction) and added a safe global error handler that returns clean JSON errors without stack traces.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Malformed JSON arrives at `defaultJsonParser` | Triggers syntax error into error middleware |
| 2 | Error middleware returns `400 {"error":"Invalid JSON request body."}` | **Handled Safely** |
| 3 | 300 KB JSON body arrives at `defaultJsonParser` (limit `256kb`) | Returns `413 {"error":"Request payload is too large."}` |

#### Conclusion
**Fix Verified** - Malformed and oversized requests are rejected cleanly (`400` and `413` confirmed live) with no internal stack details exposed.
