# NEXORA — Architecture

## Product direction
NEXORA is a personal organization platform: AI assistant, tasks, calendar, finance,
documents, notifications, automations and specialized agents. The slogan is
"Your life. Better organized."

## Initial stack
- Next.js + TypeScript: web application and server-side routes.
- Vercel: deployment and frontend hosting.
- Supabase: PostgreSQL, Auth, Storage and Realtime where justified.
- GitHub: source control and collaboration.

## Trust boundaries
1. The browser is untrusted.
2. Supabase Row Level Security is mandatory for every user-owned table.
3. Never expose a Supabase service-role key in browser code or any NEXT_PUBLIC variable.
4. AI providers must only be called from server-side code.
5. The AI model never receives direct database credentials.
6. The backend validates every tool/action, user ownership and authorization.
7. Destructive or external actions require explicit user approval.
8. Memory is optional, user-controlled and never acts as an authorization grant.

## Planned modules
- identity: registration, sign-in, recovery, profile and sessions.
- workspace: dashboard and preferences.
- tasks: task CRUD, priority, status and due dates.
- calendar: events, recurrence and timezone-aware scheduling.
- notifications: in-app inbox, preferences, push and email dispatch.
- finance: income, expenses, budgets, debts and reports.
- documents: private uploads, OCR, extraction, summaries and search.
- ai_engine: provider abstraction, model routing, quotas, safety and audit.
- ai_conversations: conversations, messages and attachments.
- ai_memory: explicit consent, review, edit, export and deletion.
- automations: trigger-condition-action workflows with approvals.
- agents: bounded specialist workflows.
- billing: plans, entitlements, payments and server-side webhook verification.
- admin: users, plans, providers, usage, moderation and audit.

## Deployment shape
Vercel hosts the Next.js application. Supabase hosts managed PostgreSQL,
authentication and private object storage. Scheduled work should use a reliable
scheduler/queue pattern with idempotent jobs. Do not assume a browser tab remains
open for reminders to run.

## Data lifecycle
Define retention, export and deletion behavior before launch. Database backups do
not automatically guarantee recovery of every Storage object or external provider
record. Test restoration procedures.
