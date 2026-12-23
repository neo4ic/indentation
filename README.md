# Impressions Live with Indentation

Static player and episode archive. Netlify publishes the dist directory from main without a build step.

Run locally with `python3 -m http.server --directory dist 8080`. Open http://localhost:8080.

Add a broadcast to dist/data.js using a YYYYMMDD date and an array of direct HTTPS audio URLs in playback order. Optional episode numbers and special titles live in dist/app.js. The recordings stream from their original hosts. Bookmarks and progress use browser storage.

Space Grotesk is distributed under the SIL Open Font License in dist/OFL.txt.
