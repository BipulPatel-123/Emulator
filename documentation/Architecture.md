# Architecture

```mermaid
flowchart TD
 Browser[React or local DOM] -->|HTTP and cookie| API[Node API]
 API --> Guard[Session and role checks]
 Guard --> Domain[Hospital actions]
 Domain --> Store{Store}
 Store --> SQLite
 Store --> MongoDB
 API -->|private| FastAPI
 API -->|optional| Cloudinary
 API -->|optional| SMTP
 API -->|refresh| Browser
```

## Entity relationships

```mermaid
erDiagram
 USERS ||--o| PATIENTS : identifies
 USERS ||--o| DOCTORS : identifies
 USERS ||--o| STAFF : identifies
 DEPARTMENTS ||--o{ DOCTORS : groups
 PATIENTS ||--o{ APPOINTMENTS : books
 DOCTORS ||--o{ APPOINTMENTS : attends
 APPOINTMENTS ||--o{ RECORDS : documents
 APPOINTMENTS ||--o{ PRESCRIPTIONS : issues
 APPOINTMENTS ||--o{ REPORTS : requests
 TESTS ||--o{ REPORTS : names
 ROOMS ||--o{ BEDS : contains
 BEDS ||--o{ ADMISSIONS : hosts
 PATIENTS ||--o{ ADMISSIONS : receives
 PATIENTS ||--o{ BILLS : owes
 BILLS ||--o| PAYMENTS : settles
 SUPPLIERS ||--o{ MEDICINES : provides
 MEDICINES ||--o{ TRANSACTIONS : changes
 USERS ||--o{ AUDIT : performs
 USERS o|--o{ NOTIFICATIONS : receives
```

Profiles reference a user ID. Appointment patient and doctor fields point to those user IDs. Public feedback is separate. Reports snapshot the test name. Payments are unique by bill ID. Active appointments have partial unique indexes on doctor/time and patient/time. Active admissions have independent partial unique indexes on bed and patient. SQLite serializes writes with BEGIN IMMEDIATE and validates before commit. MongoDB uses a revision document to serialize domain changes. The shared snapshot approach reads all collections and is unsuitable for large workloads.

## Use cases

```mermaid
flowchart TD
 Patient --> Book[Book or move a visit]
 Reception --> Book
 Reception --> Beds[Admit and release]
 Admin --> Beds
 Admin --> Accounts[Manage accounts and dashboards]
 Doctor --> Consult[Accept and document visit]
 Consult --> Request[Request lab work]
 Lab --> Report[Submit report]
 Request --> Report
 Report --> Review[Review and release]
 Doctor --> Review
 Patient --> Download[Download released PDF]
 Review --> Download
 Pharmacy --> Stock[Record sale and bill]
 Patient --> Pay[Simulate payment]
 Stock --> Pay
```

## Boundaries and known gaps

- Fixed roles with account enable/disable and creation. There is no custom permission editor. Doctors see only their linked visits and records. Pharmacy and lab permissions are department-wide. The demo lacks granular case assignments and comprehensive read auditing.
- The local mailbox discloses reset and verification codes by design. Keep the demo private. No production secrets belong in Git. A session expires after one hour. Sign-in replaces the prior session for that account.
- PDF checks cover size and signature only. Use trusted fictional documents. There is no malware scanning, clinical validation, consent management or regulatory certification.
- Slot selection uses daily IST hours and the same hours every day. The queue assumes 15 minutes per earlier active visit. Manual priority affects ordering. No emergency triage. Upcoming visits appear in-app without scheduled reminder delivery.
- Chat matches English and Hindi keywords in a small authored FAQ. It does not interpret symptoms. The interface is primarily English. The chart model uses simulated hourly counts, not real arrival history. MAE measures average absolute error in visits per hour. Weekly demand uses 28 days of sales, including zero days. Both estimates are teaching examples.
- Account administration, lab catalog, department and supplier controls cover common actions, without full editing/deletion for every entity. The calendar uses a date filter and slot picker. PWA caching is limited to the logo. Payments are simulated and documents print through the browser.
- The app has no live hospital or ambulance numbers. Deployment, third-party storage and email delivery require separate configuration and validation.