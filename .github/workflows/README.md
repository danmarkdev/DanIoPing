<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=000000&height=180&section=header&text=DanIoPing&fontColor=ffffff&fontSize=42" width="100%" alt="DanIoPing" />

**A zero-dependency keep-alive for Supabase free-tier databases**

[Live Dashboard](https://danmarkdev.github.io/DanIoPing/)

</div>

## About

Supabase pauses free-tier projects after a period of inactivity. DanIoPing sends a small daily query to the database behind the [Dan.Dev Portfolio](https://drosalejos.vercel.app/) so its Community Feedback section stays online.

## Features

- Daily scheduled ping through GitHub Actions (00:17 UTC, 8:17 AM Manila)
- Records HTTP status, latency, and result of each check in `pings.json`
- Keeps the latest 1,000 records
- Dashboard with availability, average latency, search, and request history
- No npm packages needed

## Run Locally

Requires Node.js 18 or higher. Set `SUPABASE_URL` and `SUPABASE_ANON_KEY` as environment variables first.

```bash
npm run ping    # ping, skipped if the last success was under 6 hours ago
npm run force   # ping now
npm run loop    # check every 60 minutes
```

Optional variables: `LOG_FILE`, `MIN_HOURS`, `INTERVAL_MINUTES`.

> **Note:** If `pings.json` can't be loaded, the dashboard shows sample entries labeled **DEMO DATA**.

## Tech Stack

Node.js · Supabase (PostgREST) · GitHub Actions · HTML, CSS, JavaScript

## Author

**Danmark Rosalejos**: [GitHub](https://github.com/DanmarkDev) · [Portfolio](https://drosalejos.vercel.app/)

## License

MIT

<img src="https://capsule-render.vercel.app/api?type=waving&color=ffffff&height=90&section=footer" width="100%" alt="" />
