# Lang

A prompt-driven AI language learning app. Next.js App Router, TypeScript, SQLite (Cloudflare D1), Drizzle, OpenAI SDK, Zod and Tailwind CSS.

## Getting started

```bash
npm install
npm run db:setup
npm run dev
```

The app runs in mock mode by default: it returns the fixed English samples in `src/lib/mock.ts` and prints the assembled prompt to the server log.

To send real requests, copy `.env.example` to `.env.local` and set `AI_MODE=live`, `OPENAI_API_KEY` and `OPENAI_MODEL`.

## Data flow

`generate-form` → `app/actions.ts` → read the database (user, learning language, level for the skill, metadata of its last 30 materials) → `prompts/` → `lib/ai.ts` (validated with Zod) → insert into `materials` → redirect to `/{skill}?id=…`

## Structure

- `src/app`: pages and Server Actions
- `src/components`: forms, navigation and the material view
- `src/db`: schema, client, queries and seed data
- `src/prompts`: shared parts in `shared.ts`, plus one file per skill
- `src/lib`: AI call, mock data, Zod schemas and interface text
- `src/types`: skills, genres, topics, levels and languages

## Languages

The interface follows the user's preferred language. Latin and Ancient Greek can be learned and known, but not preferred, so they have no interface text. To add a language, add it to `LANGUAGES` in `src/types/index.ts` and translate `src/lib/messages.ts`; TypeScript reports anything missing.

## Database

After changing `src/db/schema.ts`, run `npm run db:push` to update the local database. Development uses a local copy of Cloudflare D1 in `.wrangler/`, which is not committed.

## Deployment

`npm run preview` runs the production build locally in the Workers runtime. `npm run deploy` publishes it to Cloudflare.

There is no sign-in yet: the current user is the first user in the database.
