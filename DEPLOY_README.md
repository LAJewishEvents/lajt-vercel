# LA Jewish Tonight V3 — split deployment
Source: original V131 package with V3 interface and preview behavior.

## Upload to the existing production repository
1. Extract the ZIP. The root of the ZIP is the static website root.
2. Upload the root files (index.html, app.js, bootstrap.js, catalog.js, community.js, home.js, theme.css, manifest.webmanifest) to the root of the existing repository.
3. Upload the contents of assets/ into the repository's assets/ folder. Preserve all filenames and subdirectory names.
4. Upload the contents of data/ into the repository's data/ folder. Preserve their names.
5. Commit to main only when all dependencies are in place. Keep your existing Vercel project, settings, backend, and unrelated repository files. Do not replace the repository with a ZIP file.
6. Watch Vercel's existing deployment and verify the feed, icons, images, filter, network and sign-in.

Production upload: https://github.com/LAJewishEvents/lajt-vercel/upload/main
Live URL: https://laj-tonight.vercel.app/
Test without live API activity: add ?preview=1 to your hosted URL.
Normal hosted URLs retain the original Supabase integration and Google sign-in configuration.
Do not add service-role keys or secrets to the repository.

## Local test
Extract everything together. Open index.html in a browser — or run a static HTTP server from the extracted directory and use the URL with ?preview=1. Local file mode uses a data-only JS fallback because file:// browsers often block JSON fetches. Preview mode disables the production backend and sign-in. No separate Node/npm build step is required.

## Structure
- index.html: compact HTML shell
- bootstrap.js: JSON loading and safe preview selection
- app.js, catalog.js, community.js, home.js: original app behavior, split out
- theme.css: original styles plus the V3 polish
- assets/: all 137 original full-resolution assets (including fonts)
- data/featured_events.json: six original featured events (expired entries filter automatically)
- data/flyer_manifest.json: all 87 original flyer/catalog records
- data/catalog_fallback.js: data from the two JSON files for local file preview or unavailable JSON
- manifest.webmanifest: app manifest

Hosted pages load the actual JSON files first. If you edit the JSONs later, hosted pages use the new records; regenerate the portable fallback if you also want those changes in direct file previews. This package is not a database export; live event/network data come from existing services.
