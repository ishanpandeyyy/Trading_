# Local Trading Dashboard

    python -m venv .venv && source .venv/bin/activate     # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    python app.py                                          # open http://127.0.0.1:5000

- Crypto: Hyperliquid websocket (no key). Indian equities + gold/silver/oil futures: yfinance, polled every 5s (no key, ~15 min delayed on some symbols).
- Add a broker: write `history(symbol, tf)` (+ optional `stream(...)`) in `data_source.py` and call `register(...)`.
- Chart library loads from unpkg (needs internet once; browser caches it).

## Deploying
Websockets need a threaded server and a proxy that forwards Upgrade headers, e.g.
`gunicorn -w 1 --threads 100 app:app`. If websockets are unavailable the page automatically falls back to polling `/api/last` every 4s.

## Vercel
Repo root must contain `app.py`, `vercel.json`, `requirements.txt` and `static/` (Project Settings -> Root Directory = that folder, Framework Preset = Other).
Vercel is serverless: no websockets and no background threads, so the page runs in polling mode (`/api/last`, every 4s).
For true websocket streaming use a long-running host (Render, Railway, Fly.io, a VPS) with `gunicorn -w 1 --threads 100 app:app`.
# Trading_
