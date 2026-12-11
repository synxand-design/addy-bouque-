# Bloomly — Deployment Checklist

## 1. Environment variables

Create `.env` (never commit it):

```
DATABASE_URL="postgresql://user:password@host:5432/dbname"
```

**`DATABASE_URL` is required in production.** Without it the app uses a
file-based store (`data/creations.json`) in development, and **every database
call throws** in production (`src/db/index.ts`). Build and prerendering work
without a live database; the first DB-backed request fails with a clear error
until `DATABASE_URL` is set.

## 2. Database schema

The `creations` table is defined in `src/db/schema.ts` (Drizzle). Push the
schema to the production database once:

```bash
# uses DATABASE_URL from .env (see drizzle.config.ts)
npx drizzle-kit push
```

The `data` column is `jsonb`, so **no migration is needed** for the new
`bouquetStyle` / `ribbon` fields — old creations simply load with defaults
(`paper-wrap` + `pink-satin`).

## 3. Static assets are part of the repo

`public/` **must be committed and deployed**. The generated sprite PNGs
(`public/assets/**`, `public/images/**`) are served by Next.js directly.
`.gitignore` intentionally does NOT ignore `public/`.

`npm run build` runs `scripts/check-assets.js` first (prebuild) and **fails the
build** if any asset referenced in `src/lib/catalog.ts` is missing. 54 assets
were verified at the time of writing.

### Regenerating assets

```bash
npm run gen:assets          # placeholders + greenery + bouquets + ribbons + hero
node scripts/gen/hero.mjs   # refresh the hero from real flowers after a cutout
```

### Refreshing flowers & stickers from your collage sheets

```bash
# 1. put the sheets in place
#    public/raw/flowers-set1.png   (6 flowers)
#    public/raw/flowers-set2.png   (5 flowers)
#    public/raw/stickers-set1.png  (9 stickers)
#    public/raw/stickers-set2.png  (9 stickers)

node scripts/cutout.js          # writes public/raw/_preview.png + scripts/names.json
# open public/raw/_preview.png and edit scripts/names.json (component# -> asset id, "" = skip)
node scripts/cutout.js apply    # writes public/assets/{flowers,stickers}/<id>.png
npm run build                   # check-assets must pass
node scripts/gen/hero.mjs       # hero now uses the real cut-out flowers
```

## 4. Production build & start

```bash
npm run build
npm start
```

Recommended: any Node ≥ 18 host (Vercel, Railway, a VM). Set `DATABASE_URL` in
the host's environment, not in the repo.

## 5. Notes

- Old saved creations that reference removed asset ids are skipped silently by
  `BouquetCanvas` (unknown assets are dropped) — nothing throws.
- The builder glow is static; the viewer pulses and honours
  `prefers-reduced-motion` (as does `PixelPetals`, which renders nothing then).
- `next dev` works without PostgreSQL thanks to the file-based dev store, but
  **player-facing production deployments must use PostgreSQL.**
