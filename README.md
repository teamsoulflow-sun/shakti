# SoulGrow Skill Clarity Diagnostic (MVP)

Mobile-first PWA-style MVP with:
- 4-stage flow: Landing -> Basics -> Assessment -> Results
- 6 SoulGrow skill zones with 30 slider statements (1-5)
- Score ranking: Top 3 + Hidden Strength (#4)
- AI-style report generation based on score + text inputs
- Share tools: Copy summary, WhatsApp share link, downloadable result card image

## Run locally

```bash
cd /Users/sanchari/Documents/New\ project
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Files

- `index.html` - app structure and stages
- `styles.css` - mobile-first styling
- `app.js` - scoring, report generation, sharing, card generation
- `manifest.json` - PWA manifest
- `sw.js` - cache-first service worker

## Notes for production

- Current report generator is local deterministic logic for reliability.
- To use real OpenAI generation, add a backend endpoint (recommended) and pass:
  - basics + score ranking
  - evidence/constraints/goals text
  - output schema fields shown in the result sections
- Persist results with unique IDs in a database (e.g., Firebase/Supabase/Bubble DB).
- Add auth/rate limiting before public launch.
