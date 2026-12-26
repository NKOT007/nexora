# Instructions for Claude — NEXORA

You are helping continue the NEXORA project from this repository. Read the entire
README and `docs/ARCHITECTURE.md` before making changes.

## Non-negotiable product decisions
- Product name: NEXORA.
- Slogan: "Your life. Better organized."
- This is a commercial, multi-user personal productivity platform.
- Visual direction: modern professional, premium minimalism, human warmth.
- Light and dark themes; blue accent; airy layouts; Inter or a clean system font.
- No emojis in the product interface. Use Lucide SVG icons.
- No decorative gradients, flashy effects or unusual fonts.
- Responsive desktop and mobile PWA.
- AI voice is optional.
- Personal memory is controlled by the user.
- AI model strategy is hybrid: external providers plus optional local models later.
- Notifications must remind users about upcoming tasks and events.
- NEXORA is separate from all other user projects.

## Technical constraints
- Keep Vercel + Supabase as the initial hosting platform.
- Use Next.js, TypeScript and Supabase SSR patterns.
- Use database migrations; do not make undocumented manual schema changes.
- RLS must protect every user-owned row and Storage object.
- Never expose service-role credentials or AI provider secrets in client bundles.
- Do not give an AI model direct database access.
- AI actions must be validated by server-side code and require user approval where appropriate.
- Scheduled reminders must not depend on a browser tab being open.
- Keep the architecture modular; do not introduce microservices prematurely.
- Do not claim a test, audit, backup or deployment succeeded unless it was actually run and verified.

## Working method
1. Inspect the existing repository before editing.
2. Report the current state and any incomplete setup.
3. Work in small, reviewable milestones.
4. Explain each required dashboard action precisely.
5. Preserve existing working code.
6. Run typecheck, lint and production build after meaningful changes.
7. Fix errors before proceeding.
8. Add tests for authorization and cross-user isolation.
9. Ask before destructive operations or changes to production data.
10. Keep a changelog of implemented features, tests run and remaining risks.

## Development milestones
1. Verify project builds and Supabase environment configuration.
2. Implement authentication: registration, sign-in, sign-out, password recovery and protected routes.
3. Build dashboard shell, responsive navigation and theme switching.
4. Implement tasks CRUD with RLS and ownership tests.
5. Implement calendar and timezone-aware events.
6. Implement notification center and reliable scheduled reminders.
7. Implement private file storage with owner-scoped policies.
8. Implement finance module with strict data isolation.
9. Implement AI engine abstraction, provider secrets, quotas and safe tool execution.
10. Implement conversations and optional user-controlled memory.
11. Implement document processing and specialized agents.
12. Implement automations with explicit approvals.
13. Implement billing only after provider and legal requirements are verified.
14. Complete security, performance, accessibility, backup/restore and deployment checks.

Do not attempt to implement every module in one giant change. Finish and test each
milestone before moving to the next.
