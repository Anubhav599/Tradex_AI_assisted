# TradeX demo

## Run locally

Install dependencies once with `npm install`, `npm --prefix frontend install`,
`npm --prefix dashboard install`, and `npm --prefix backend install`.

Set `MONGO_URL` in `backend/.env` to a MongoDB connection string, then run
`npm run dev` from the project root. This starts:

- Landing website: http://localhost:3000
- Trading dashboard: http://localhost:3001
- Backend API: http://localhost:3002 (health: `/health`)

The dashboard proxies API calls to the backend. The backend waits for MongoDB
before accepting requests.

The dashboard watchlist contains 50 illustrative companies and simulates price
ticks locally every few seconds. Prices and index values are for visual demo
purposes only; no exchange feed is connected.

Seed a fuller portfolio view with `npm run seed:demo`. The idempotent seeder adds
sample holdings, positions, and orders without overwriting existing symbols.

The floating support assistant uses Google's Gemini API. Create a key in
[Google AI Studio](https://aistudio.google.com/app/apikey), add it as
`GEMINI_API_KEY` in `backend/.env`, and restart the backend. The key stays on the
server. Chat messages are sent to Gemini and are not saved in MongoDB.
