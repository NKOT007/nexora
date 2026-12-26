# NEXORA
**Your life. Better organized.**

NEXORA is a modular personal organization platform. This repository contains the
initial Next.js + TypeScript foundation and a Supabase database starter migration.

## Current status
This is the project foundation, not a finished product. The initial dashboard shell
and Supabase client helpers are included. Authentication screens, business modules,
AI integrations, scheduled notifications, billing and production security review
remain to be implemented and tested.

## Requirements
- Node.js LTS
- npm
- A Supabase project
- A GitHub repository
- A Vercel project

## Run locally (Windows CMD)
1. Extract the ZIP to a folder such as `C:\Users\YOUR_USER\NEXORA`.
2. Open CMD and enter the project folder:
   `cd C:\Users\YOUR_USER\NEXORA`
3. Install dependencies:
   `npm install`
4. Create your local environment file:
   `copy .env.example .env.local`
5. Open it:
   `notepad .env.local`
6. Fill in the Supabase Project URL and publishable/anon key from the Supabase dashboard.
7. Start the development server:
   `npm run dev`
8. Open `http://localhost:3000`.

Do not put the Supabase service-role key in a `NEXT_PUBLIC_` variable. Do not commit
`.env.local`.

## Supabase database
Review `supabase/migrations/0001_initial_schema.sql` before applying it. Apply it to
the intended Supabase project using the SQL Editor or Supabase CLI. This migration
creates starter tables and RLS policies; it does not finish the security configuration.
Test access with two separate accounts before using real data.

For private files, create a private Storage bucket named `nexora-private-files` and
implement owner-folder policies before enabling uploads. Do not make private user
documents public.

## Vercel deployment
Connect the GitHub repository to Vercel. Add the same public Supabase environment
variables in Vercel Project Settings for Preview and Production as appropriate.
Deploy only after the database migration and redirect URLs are configured.

## Project structure
```text
NEXORA/
  docs/
    ARCHITECTURE.md
    SECURITY_CHECKLIST.md
    CLAUDE_HANDOFF.md
  src/
    app/
      globals.css
      layout.tsx
      page.tsx
    lib/
      env.ts
      supabase/
        client.ts
        server.ts
  supabase/
    migrations/
      0001_initial_schema.sql
  .env.example
  .gitignore
  package.json
  tsconfig.json
  next.config.ts
```

## Important
The SQL migration is a starter. Review it, apply it only to the correct project,
and verify policies before launch. This repository does not yet provide a production
authentication flow, AI engine, notification scheduler, billing integration or
complete data export/deletion system.
