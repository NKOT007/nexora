# NEXORA


**En ligne :** https://nexora-five-peach.vercel.app

> Projet réalisé avec l’aide d’une IA.

**Your life. Better organized.** Tâches, calendrier et rappels. Next.js, PostgreSQL (Neon), Vercel.

## Installation
1. `npm install`
2. Copier `.env.example` vers `.env.local` et remplir les valeurs (ne jamais l'envoyer sur GitHub).
3. `npm run dev`

Au déploiement de production, `scripts/migrate.mjs` crée les tables et le compte administrateur.
Les rappels sont envoyés par `.github/workflows/rappels.yml` toutes les 5 minutes environ (GitHub peut avoir du retard) et à chaque ouverture de l'application.

Voir `docs/ETAT.md` pour ce qui est fait et ce qui reste.
