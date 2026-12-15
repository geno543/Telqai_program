# Telqai

The website of Telqai, a free live course in Arabic that teaches high school and university students n8n, AI agents and automation.

## Run it

```bash
npm install
cp .env.example .env   # then fill in the values
npm run dev
```

`npm run build` type-checks and writes the site to `dist/`. `npm run lint` checks the code.

## Change things

| What | Where |
|---|---|
| Any text on the site | `src/content.ts` |
| Open or close applications | `APPLY_DEADLINE` and `NEXT_COHORT` in `src/config.ts` |
| Email and social links | `src/config.ts` |
| Colours, type and layout | `src/styles.css` (the tokens are at the top) |
| The 3D letter on the first screen | `src/world/world.ts`, drawn from the paths in `src/mark.ts` |
| Partner logos | `public/partners/` |
| The image shown when a link is shared | `public/og.png` |

When `APPLY_DEADLINE` is in the past, `/join` says that applications are closed. Set it to a future date and the application form opens.

## Where the forms go

- **Applications** (`/join`) call the `submit_registration` function in Supabase. The schema is in `database/new_database_setup.sql`.
- **Contact** sends through EmailJS.

## Built with

React, TypeScript, Vite and plain CSS. The letter on the first screen is a Blender render (`art/telqai-mark.blend`); `src/light.ts` runs the light through it. The typeface is Alexandria, served from the site itself. Motion stops for visitors who ask their device for less of it.
