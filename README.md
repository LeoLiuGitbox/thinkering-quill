# Thinkering Quill

Thinkering Quill is a focused **WA GATE / ASET prep app** for primary-aged learners.

The current product direction is intentionally focused on two active areas:

- **Reading Comprehension** stays exam-focused and keeps the existing drill / upgrade / feedback loop
- **Writing** is being repositioned as a **writing coaching system**, not a one-shot "write a full piece and let AI score it" tool

## Product Shape

The app currently enables two WA GATE / ASET-aligned areas:

- **Reading Comprehension**
- **Writing**

Quantitative Reasoning and Abstract Reasoning are currently closed in the product surface. Their code and historical records remain for compatibility, but new QR/AR practice is not offered.

Writing now follows a different training model:

- `micro_skill_drill`
- `guided_writing`
- `full_task`

That means the writing module is intended to help learners improve:

- prompt interpretation
- idea selection
- structure
- detail and specificity
- `show, not tell`
- revision

Image prompts may still exist, but only as support for staged `full_task` sessions rather than as the default writing entry point.

## Current Direction

This repository is evolving away from a broad "magical learning world" pitch and toward a more honest definition:

- a **highly targeted prep app** for Reading Comprehension
- a **coaching-oriented writing system** for Writing

AI is expected to help with:

- scaffolding
- examples
- revision prompts
- feedback wording

AI is **not** treated as the default authoritative writing scorer.

## Docs

Core product and system documents:

- [PRD](./docs/product/thinkering_quill_prd.md)
- [System Design](./docs/product/DESIGN.md)

K12 database work is currently kept as a separate data-layer track:

- [K12 schema init SQL](./db/k12_learning_engine_init.sql)
- [K12 API examples](./docs/k12_learning_engine_api_examples.md)

## Development

Create a local env file with at least:

```bash
DATABASE_URL="file:./prisma/dev.db"
OPENAI_API_KEY="your-openai-api-key"
```

Start the local development server:

```bash
npm run dev
```

Then open:

```text
http://localhost:3000
```

## Notes

- The current codebase still contains older assumptions in places; PRD and DESIGN now reflect the updated Writing direction.
- K12 knowledge-structure integration is being treated as a separate architecture/data track and is not yet the default application backbone.
- Review screens are expected to teach from mistakes: missed or skipped questions should show the full question, context, student answer, correct answer, and explanation.
- This is a local-first app. It uses lightweight profile selection, but score-affecting routes should compute correctness from server-persisted questions rather than trusting client-submitted answers.

## Vercel Deployment

The local sqlite file is only for development. Production deployments must set a persistent database URL:

```bash
DATABASE_URL="libsql://your-database.turso.io"
TURSO_AUTH_TOKEN="your-turso-token"
```

`LIBSQL_AUTH_TOKEN` or `DATABASE_AUTH_TOKEN` can be used instead of `TURSO_AUTH_TOKEN`.

Local development keeps the original profile picker and does not require username/password login.
The public Vercel deployment requires username/password login.

The first `leo_admin` login on Vercel is bootstrapped from `LEO_ADMIN_PASSWORD` or `ADMIN_INITIAL_PASSWORD`.
After that, the admin password is stored as a database hash and can be changed from the admin login screen.
Set the same bootstrap variable in Vercel before the first login:

```bash
LEO_ADMIN_PASSWORD="change-this-admin-password"
AUTH_SECRET="a-long-random-session-secret"
```

To provision Turso, push the database variables to Vercel, apply migrations, and seed artifacts:

```bash
brew install tursodatabase/tap/turso
npm i -g vercel
turso auth login
vercel login
vercel link
npm run db:setup:vercel
```

The script uses `thinkering-quill` as the Turso database name. Override it with:

```bash
TURSO_DATABASE_NAME="my-db-name" npm run db:setup:vercel
```

If you want the script to deploy production after setup:

```bash
RUN_VERCEL_DEPLOY=1 npm run db:setup:vercel
```

If the Turso database already has the schema, skip migrations:

```bash
SKIP_MIGRATIONS=1 npm run db:setup:vercel
```

To reset the `leo_admin` password in the configured database:

```bash
NEW_ADMIN_PASSWORD="new-password" npm run admin:reset-password
```

For Turso/Vercel production, run it with the production database credentials:

```bash
DATABASE_URL="libsql://your-database.turso.io" TURSO_AUTH_TOKEN="your-turso-token" NEW_ADMIN_PASSWORD="new-password" npm run admin:reset-password
```

## Checks

```bash
npm run typecheck
npm run test
npm run build
npm run check
```
