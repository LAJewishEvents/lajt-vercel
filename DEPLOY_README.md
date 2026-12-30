# LA Jewish Tonight V4.5 — Lite Deployment

This is the hosted deployment of the V4.5 standalone build. It preserves the original media and data and keeps the HTML lightweight. The website uses the same existing backend configuration; the hosted build has not been signed in to a live account during testing.

## Package layout
- index.html — lightweight root HTML
- bootstrap.js — version and JSON initialization; file/preview mode detection
- app.js, catalog.js, community.js, home.js — application and event/network logic
- theme.css — styles (including all V4 through V4.5 refinements)
- manifest.webmanifest — app manifest
- assets/ — 137 original images, icons and fonts
- data/featured_events.json — six curated event records
- data/flyer_manifest.json — 87 flyer catalog records
- data/catalog_fallback.js — matching bundled data for browsers that cannot fetch the JSON files

## Deploy to the existing Vercel-connected GitHub repository
1. Extract the ZIP locally. Do not upload the ZIP itself.
2. Confirm the GitHub repository connected to the production Vercel project for LAJewishTonight.com. Use the account with push access.
3. Upload/commit the contents of this package at the repository root. Keep `assets/` and `data/` intact, including their exact filenames; overwrite matching project files, but do not delete unrelated existing files (e.g. existing Vercel configuration).
4. Prefer a separate review branch and preview deployment first. Test the Events and My Network toggle, featured events/images, date filters, complete event-card actions, and live Google sign-in against the existing backend. A preview URL with `?preview=1` explicitly disables live APIs and authentication and uses the bundled data.
5. After review, merge to the Vercel production branch. Do not change your existing domain, backend settings, service configuration, or credentials merely to deploy this static update.

No npm installation, build command or additional database import is required for this static version. Upload all provided files together. The JSON files are read automatically by the application; they are not a Supabase database export.

## Local test
Extract all folders together and serve this directory with a static HTTP server (e.g. `python -m http.server 8000`). Open `http://localhost:8000/?preview=1` to use bundled events safely. Local file mode also uses the fallback data, though a phone's content viewer may not resolve adjacent files; use the standalone preview for phone-only testing.

## V4.3 changes
- Compact integrated My Network introduction; prior animated image remains hidden.
- Independent Events / My Network views with an explicit return toggle.
- Uniform event-card sizes; restored three-tier full-card action layout.
- Bright green WhatsApp invitation tile.
- Secret Admirer, Weekend Social Radar, Social Universe and local-circle panel hidden; redundant empty Discover People card removed. Existing friends, member search, requests and community activity remain available.

## V4.4 changes
- More prominent full-width network heading and supporting text, maintaining the integrated background and existing branding.
- Removed the Explore the network action row and the Discover events → Invite friends → Go together text row.
- No changes to the bundled data, assets, authentication or other features.

## V4.5 changes
- Centered, borderless editorial My Network welcome with smaller responsive headline, delicate gold details and a subtle warm gradient.
- Existing wording, integrated layout, absence of the former CTA and steps, all network controls, media and data are preserved.
