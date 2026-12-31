# Close the backroom: only the ride app is open, investors must register

## What you asked for
- Cost breakdown, compliance position and the R2,000 bridge runway must not be visible to people in the investor room.
- Only the app as it is meant to be used stays open to the public.
- No more walk-in viewing of the investor room. Potential investors must register.

## Recommended investor entry (safest that is still convenient)
1. The investor registers a real account: email and password with a confirmation link, or "Continue with Google".
2. On first sign-in they give name and company and accept the confidentiality terms once.
3. They go straight into the investor room. No waiting for you.
4. You get an alert for each new investor, and the Investor Access screen lists them with a "Remove access" switch.

Why this one: today anyone can type any name and email and walk in. With registration the email address is proven to be theirs, each entry is tied to one account, and you can switch a person off afterwards. Approving each person first would be slightly safer, but you said waiting on you could put investors off.

## Where each page ends up

Open to everyone (the app itself):
- Home, sign-in and sign-up, Hail now, guest ride, live trip tracking link
- Passenger sign-up page, Why join (for tuk owners), Owner pitch
- Passenger rights, Community announcements, Community safety
- Privacy policy, Terms of service, payment result pages

Signed-in users only (unchanged): passenger, driver, owner, marshal, police and admin screens.

Registered investors and admins only:
- Investor room
- Investor funding pages (overview, R2m fleet, hardware only, scale funding, hybrid funding, eSwatini)
- DOT presentation, Franchise options, Eersterust pilot summary
- Revenue-share agreement

Admin only (you):
- Cost breakdown, Compliance position, R2,000 bridge runway  <- the fix you asked for
- Business portal, Road competency pilot, TV remote concept, Drive-to-Own pages
- Everything already locked: CIPC tracker, Form 9A, operating licence application, regulatory registration, insurance shortlist, patent page

Tell me if any page should move to a different group.

## Other changes
- The home page loses its Business Portal button; the Investors button leads to "Register or sign in as an investor".
- The investor room loses its links to cost breakdown, compliance and the bridge runway.
- Search-engine listings (sitemap, robots, llms file) keep only the open pages.
- Everyone who entered the room with the old name-and-email form or an invitation code loses access and must register. Invitation codes are retired.
- Your three owner accounts keep full access to everything.

## Limits to know
- The investor and admin pages are hidden from visitors and crawlers, but their text still travels inside the site's code, so a determined technical person could dig it out. Optional idea below reduces this.
- Nothing changes on tukconnect.com until you publish.

## Technical details
- New table `investor_members` (user_id unique, full_name, company, accepted_at, revoked_at, ip_address). Grants plus RLS: a user reads own row; admins read and update all; inserts only through the edge function (service role).
- New security-definer function `is_active_investor()` returning true when the caller has an unrevoked row.
- Edge function `investor-access`: add `join` (requires a signed-in user whose email is confirmed; writes the row, calls the existing owner alert). Remove the anonymous `enter`, `accept`, `session` and `request` actions.
- First build step: confirm sign-up cannot yield a session with an unconfirmed email; `join` rejects unconfirmed emails regardless.
- New `InvestorRoute` component (sign-in -> terms step -> content; admins pass) replaces `InvestorNdaGate` on all investor routes in `src/App.tsx`. `/auth?next=/investor-room` returns the investor to the room.
- Move routes to `ProtectedRoute requiredRole={['admin']}` as listed. Update `src/lib/pageAccess.ts` lists and its test (one test per group, including that cost breakdown, compliance and bare-minimum are admin-only).
- `/investor-access` admin screen: replace codes/requests tabs with the member list and revoke switch; keep the entry history read-only.
- Remove links to locked pages from open pages (`Index.tsx`, `InvestorRoom.tsx`, `searchRoutes.ts`, others found by search); clean `public/sitemap.xml`, `public/robots.txt`, `public/llms.txt`.
- Update the visibility-policy memory.
- Check in the browser at phone size: signed-out visitor is sent to sign-in on every locked page; a signed-in non-investor sees the terms step; cost breakdown redirects non-admins.

## Optional ideas
- Load investor and admin pages as separate code files fetched only after access is granted, so their text is not in what every visitor downloads.
- Drop the old `investor_access_codes` and `investor_access_requests` tables once you no longer need the history.
