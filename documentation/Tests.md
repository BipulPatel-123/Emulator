# Verification record

Executed on Windows with Node 24.14.1. Run from the root.

| Command | Observed result |
|---|---|
| cd backend and run node --test | 199 tests passed, 0 failures |
| node backend/tests/browser.mjs | Edge reported 51 dashboard navigation checks at 390 px and 51 at 1366 px |
| node --check frontend/src/app.js | Parsed |
| node --check backend/server.js | Parsed |
| python -m py_compile ai-service/main.py | Parsed only |

The HTTP test starts a separate in-memory SQLite process. It checks seed data, registration, verification, all six logins, access denial, concurrent booking conflict, doctor acceptance, prescription, lab stages, PDF denial before release and across accounts, draft and review, stock decrement, invoice payment replay, competing admissions, discharge and logout. The file fixture is a PDF signature test string, not a visual PDF test.

The browser test copies source into an isolated temporary directory, signs in through the API, clicks each dashboard navigation link and checks main content and horizontal overflow. EDGE can point to another Chromium executable. It does not submit every form or verify every visual detail. The local home page also rendered in headless Edge.

Unverified here: npm installation and React/Vite compilation, Express/JWT, MongoDB transactions, Docker Compose, FastAPI runtime and model metrics, SMTP, Cloudinary, Socket.IO, QR rendering, cloud hosting, load tests and clinical security. npm registry lookup failed with ENOTFOUND. Docker and MongoDB executables and FastAPI were unavailable. No synthetic accuracy result is claimed.
Additional tests verify a disk-backed restart, single-use password recovery, expiry, rescheduling, cancellation, slot reuse and report redaction.

The regression suites add 194 checks for role-specific authorization, unauthenticated requests, appointment rules, private record visibility, laboratory review, bed assignment, billing, pharmacy inventory and account validation. All use synthetic data and the local SQLite runtime.
