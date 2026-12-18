# Emulator

## MediConnect AI

A fictional teaching hospital for a full-stack portfolio. Follow a visit from booking to consultation, lab review and a simulated invoice. Use synthetic data only. This application cannot provide care, dispatch assistance, or handle real patient information.

## Run locally in under a minute

Use Node.js 24. Extract the ZIP, open the project folder and double-click **Start-Demo.cmd** on Windows. Alternatively, run the command below from the project root.

```sh
node backend/server.js
```

Open http://localhost:4173, click **Login**, expand **Fictional demo accounts** and select a role. Stop the server with Ctrl+C. The first launch creates hospital.sqlite in the working directory. Restart from the same folder to keep changes. Use a new DB path for a fresh dataset.

| Role | Email | Try first |
|---|---|---|
| Patient | patient@demo.test | Visits → request a slot |
| Doctor | doctor@demo.test | Accept a visit with Dr Meera Sen |
| Super admin | admin@demo.test | People, bed board, charts and audit |
| Receptionist | receptionist@demo.test | Register a patient or assign a bed |
| Pharmacist | pharmacist@demo.test | Edit stock and issue a demo sale |
| Laboratory technician | lab@demo.test | Schedule a test and submit its PDF |

All seeded accounts use **Demo@2026**. Two additional doctors use doctor2@demo.test and doctor3@demo.test. The seed function in backend/services/domain.js creates eight identities, three departments, three rooms with twelve beds, a test, a supplier and a stock item. Bookings start empty. Never publish seeded credentials on an accessible server.

## Five-minute walkthrough

1. As the patient, book Dr Meera Sen tomorrow at 10:00 IST. Check the numbered token and queue estimate.
2. Sign out and use the doctor login. Accept the request. Add a fictional consultation, issue a fictional prescription and request Sample panel before marking the visit complete.
3. As lab staff, schedule the request, mark the sample collected, start processing and attach a fictional PDF under 2 MB. Enter a transcription. The draft uses this text, without PDF extraction or OCR.
4. As the doctor, open Lab, generate a draft, compare it with the original document and verify the corrected text. As the patient, download the reviewed file and simulate payment. Use Print / Save PDF on records and invoices.
5. As the pharmacist, select the prescription under Sale and check the stock history. As reception, reserve an available bed, admit and release. The admin overview shows payments and activity. Separate browser profiles allow simultaneous sessions for different roles.

## Runtime choices

| Component | Local demo, tested | Optional connected configuration, unverified |
|---|---|---|
| Web | Native DOM renderer and CSS | React 18, Vite, Tailwind, Lucide, Framer Motion, Recharts, QR |
| API | Node HTTP, scrypt, opaque HttpOnly session | Express, bcryptjs, signed JWT plus server-side session |
| Store | SQLite transaction over a JSON snapshot | Mongoose collections and MongoDB replica-set transactions |
| Updates | 7-second polling, deferred while editing | Socket.IO invalidation plus periodic refresh |
| Assistance | Bilingual FAQ, excerpt, observed counts, sales average | FastAPI and scikit-learn on a private network |
| Documents | Private API download, bytes in database | Optional authenticated Cloudinary PDF storage |
| Mail | Local code shown on screen | SMTP verification, recovery and generic update messages |

## Run the optional stack

Install Docker with Compose, copy .env.example to .env, and set JWT_SECRET to an independent random secret. Leave the Cloudinary and SMTP values empty for local simulation. Run the following from the root with package and image registry access.

```sh
docker compose up --build
```

Open http://localhost:4173. Compose uses a separate MongoDB volume. The API serves the compiled UI, and only the API talks to the AI container. Stop with docker compose down. Keep the exposed port on loopback. Run the local and Docker versions separately because they use the same port. The two password formats require separate stores.

For a manual build install dependencies in frontend and backend with npm install, then run npm run build in frontend. Set FULL=1, MONGO_URI, ORIGIN, JWT_SECRET and AI_URL in the server environment. Run node backend/server.js from the root. For Python use a Python 3.12 virtual environment, install ai-service/requirements.txt and run uvicorn main:app --port 8000 from ai-service. Use a local replica set or Atlas. No npm dependencies are required for the default demo.

## Engineering notes

See [architecture and limits](documentation/Architecture.md), [tests](documentation/Tests.md), [deployment](documentation/Deployment.md), [plan](documentation/PLAN.md) and [OpenAPI](documentation/openapi.json). Import documentation/MediConnect.postman_collection.json into Postman. Start with the patient login so the cookie jar retains the session. Requests use JSON string fields and X-Medi set to 1.

This prototype is designed for small demonstrations. No external service has been provisioned or deployment performed.