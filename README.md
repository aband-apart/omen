# OMEN — Daily Vibe Check

A GitHub Pages site that loads daily reports from `/reports/YYYY-MM-DD.json`.

## Setup

1. **Push this repo** to GitHub (`github.com/yourusername/omen` or any name).
2. Go to **Settings → Pages** → Source: `main` branch → `/ (root)`.
3. GitHub will publish the site at `https://yourusername.github.io/omen/`.

## Adding daily reports

Drop a JSON file in `/reports/` named `YYYY-MM-DD.json` — e.g. `2025-05-07.json`.

The page auto-loads today's date on load. Previous-day nav arrows let you browse history.

---

## JSON Schema

```json
{
  "defcon_level": 3.4,          // float 1.0–5.0 — drives the level display and color
  "signals": [                   // array of strings, 2–4 bullets
    "Signal one",
    "Signal two"
  ],
  "tarot": {
    "card": "The Tower",         // card name
    "orientation": "Reversed",   // "Upright" or "Reversed"
    "read": "Interpretation..."  // OMEN's read on the pull
  },
  "translation": "One-line summary. The thing you say after.",
  "analysis": [                  // array of current affairs items
    {
      "headline": "Topic name",
      "body": "OMEN's take."
    }
  ],
  "astro": "Sky context paragraph. Optional — omit the key to hide the section.",
  "generated_at": "2025-05-06 06:00 UTC"   // optional, shown in footer
}
```

### Optional fields

- `astro` / `sky` — both keys work; section hides if absent
- `analysis` — section hides if empty array or absent
- `generated_at` — footer timestamp; falls back to date string

### Alternate key aliases

| Canonical | Also accepted |
|-----------|--------------|
| `defcon_level` | `defcon` |
| `analysis[].headline` | `analysis[].topic` |
| `analysis[].body` | `analysis[].text` |
| `astro` | `sky` |

---

## Automating report generation

Run a script (GitHub Actions, cron, Zapier, etc.) that:
1. Calls Claude / Glyph with a DEFCON briefing prompt
2. Outputs the JSON above
3. Commits it to `/reports/YYYY-MM-DD.json` on `main`

The page will pick it up on next load with no deploy step needed.
