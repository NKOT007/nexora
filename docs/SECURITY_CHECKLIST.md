# NEXORA — Security release checklist

Do not launch publicly until these checks have been completed and documented.

## Secrets
- [ ] Keep `.env.local` out of Git.
- [ ] Never expose service-role keys, AI keys or payment secrets to the browser.
- [ ] Add production secrets only in Vercel project settings.
- [ ] Rotate any key accidentally committed or shared.

## Supabase
- [ ] Enable RLS on every table exposed through the Data API.
- [ ] Review every policy with two separate test accounts.
- [ ] Verify user A cannot read, update or delete user B data.
- [ ] Keep Storage buckets private unless a file is intentionally public.
- [ ] Add Storage object policies restricting access to the owner's folder.
- [ ] Review Auth email verification, password recovery and redirect URLs.
- [ ] Apply database migrations through a controlled process.

## Application
- [ ] Validate all input on the server.
- [ ] Add rate limits to sign-in, AI, uploads and expensive endpoints.
- [ ] Add upload size/type limits and malware scanning strategy.
- [ ] Protect against XSS, CSRF, SSRF, injection and prompt injection.
- [ ] Use secure cookies and HTTPS.
- [ ] Add safe error messages; never leak stack traces or secrets.
- [ ] Add audit events for sensitive actions.
- [ ] Require confirmation for external or destructive AI actions.

## Operations
- [ ] Configure independent backups and test restoration.
- [ ] Monitor errors, latency, quotas and unusual activity.
- [ ] Define retention and deletion procedures.
- [ ] Test mobile layout and accessibility.
- [ ] Run dependency and secret scans before every release.
