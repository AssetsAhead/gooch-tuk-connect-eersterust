# Access decisions
- Investor access is account-based membership, verified by the investor-access function; do not trust local room passes or demo roles for investor/admin pages. This makes revocation apply to the registered person.
- Keep page access groups in src/lib/pageAccess.ts and enforce them in App.tsx; working documents require a real administrator. This prevents proposal navigation from reopening backroom tools.
