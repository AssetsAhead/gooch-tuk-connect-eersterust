# Current work

## Registered investor access
- [x] Account membership replaces anonymous room passes and invitation codes
- [x] Backroom pages are admin-only; investor and public links removed
- [x] Private pages removed from crawler listings and public search
- [x] Owner membership list with removal/restoration and earlier entry history
- [x] Visitor page locks and simulated account-flow tests pass
- [ ] Enable email confirmation in external Supabase to allow new email/password registrations (currently Google is available)
- [ ] Live Google/email registration and signed-in investor/admin walkthrough: requires an actual app account; this environment cannot mint external Supabase sessions

## Earlier security follow-ups (outside this change)
- Outdated packages; server-verified QR/PIN clock-ins; role-lookup and document-history permissions
- Fare floor awaits owner's fare rules; leaked-password protection awaits owner's Supabase setting
- Confidential page content still ships in site code; a separate server-delivered-content change is needed for resistance to extraction
- Older notifications test has a broken mock
