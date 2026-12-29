# Open tasks

## Security check (29 Dec 2026)
- [x] Lock internal working pages to admins
- [x] Close who-can-see/change gaps in stored records and uploaded files
- [x] Stop signed-in strangers sending email/SMS/WhatsApp through the app
- [x] Limit reports, incident tools and driver matching to the right roles
- [x] Investor room: re-check each entry with the server, stronger codes
- [x] Payments: take the amount from the ride, not from the phone
- [ ] Update outdated packages (Capacitor, jsPDF, Vitest and their sub-packages) and re-test
- [ ] Fare floor on new rides — waiting on owner's fare rules (R15 per person? SASSA discount?)
- [ ] Clock-ins marked "verified" by the phone (QR/PIN) — move the check to the server
- [ ] Role lookup open to signed-out callers; admin-who-drives can edit own score; owners see replaced driver documents
- [ ] Investor room content still ships in the page code — move it server-side for true confidentiality
- [ ] Leaked-password check: owner must switch on in the Supabase dashboard (Auth settings)
- [ ] Old notifications test fails (broken mock, predates this work)
- [x] Lock DOT presentation and Franchise options to admins (owner chose these; investor and business pages stay open)
- [x] Investor entry is self-service; DOT presentation, Franchise options, cost breakdown, compliance and bridge-runway pages open to people inside the room; public links removed
- [ ] Optional: confirm an investor's email before entry (needs working outbound email for outsiders)
