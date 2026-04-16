# Aura AI Backend

Express.js API server with built-in datasets powering the Aura AI chat UI.

## Quick Start

```bash
npm install
npm start
# Server runs at http://localhost:3001
```

For auto-reload during development:
```bash
npm run dev
```

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/health` | Server health check |
| GET | `/api/data` | List all available datasets |
| GET | `/api/data/:name` | Fetch a specific dataset |
| GET | `/api/chats` | Chat history list |
| GET | `/api/memory` | User memory items |
| GET | `/api/kpis` | KPI summary cards |
| POST | `/api/chat` | Send a message, get AI response |
| POST | `/api/chat/stream` | SSE streaming response |

## Chat Request

```json
POST /api/chat
{
  "message": "Show me regional sales breakdown",
  "tools": ["web", "code"],
  "history": []
}
```

## Available Datasets

- `regional_sales` — Q4 revenue by region with growth & churn
- `kpi_summary` — 6 top-level KPI cards
- `monthly_revenue` — H2 monthly actual vs target
- `top_products` — Product line performance
- `customer_segments` — Enterprise / Mid-Market / SMB breakdown
- `chat_history` — Sidebar conversation list
- `memory` — User preference memory items

## Smart Query Routing

The AI engine understands natural language queries and returns structured responses:

| Query keywords | Response type |
|----------------|---------------|
| kpi, summary, overview, performance | Stats cards + insight |
| region, breakdown, table | Regional table + insight |
| product, plan, sku | Products table + insight |
| segment, enterprise, smb | Segment table + insight |
| revenue, monthly, trend | Monthly table + stats |
| churn, retention | Code + insight |
| code, function, python, typescript | Code block |

## Frontend Connection

Set `API_BASE` in the frontend HTML to point to this server:

```js
const API_BASE = "http://localhost:3001";
```

Then all chat messages, history, memory, and dataset loads will be live.
