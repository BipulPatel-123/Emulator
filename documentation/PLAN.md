# Delivery sequence
1. Define role ownership, collection boundaries and conditional writes. Start with seeded records.
2. Serve the public directory and authenticate verified accounts. Check session expiry.
3. Project each workspace from server-authorized data. Check cross-role isolation.
4. Reserve slots, move the queue and link visits to notes, prescriptions and follow-ups. Race conflicting bookings.
5. Connect labs, stock, admissions and invoices. Test discharge, duplicate occupancy and payment.
6. Invalidate authorized snapshots over Socket.IO or polling.
7. Add private retrieval and forecasting with a transparent offline baseline.
8. Exercise the local HTTP workflows and document gaps.
9. Package source, environment, diagrams and deployment notes.

Browser → same-origin API → domain operations → transactional store. Only the API reaches the optional private Python service. All example identities are fictional.