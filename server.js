const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// ─── DATASETS ─────────────────────────────────────────────────────────────────

const datasets = {
  regional_sales: {
    meta: { title: "Q4 Regional Sales", updated: "2024-12-31" },
    headers: ["Region", "Revenue", "vs Target", "Growth", "Churn"],
    rows: [
      ["North America", "$1.84M", "108%", "+22%", "3.1%"],
      ["Europe",        "$1.02M", "103%", "+15%", "4.4%"],
      ["APAC",          "$680K",  "118%", "+34%", "2.8%"],
      ["LATAM",         "$300K",  "91%",  "+8%",  "6.2%"],
    ],
  },

  kpi_summary: [
    { v: "$3.84M", l: "Total Revenue",    c: "+18%", up: true  },
    { v: "94.2%",  l: "Retention Rate",   c: "+2.1pp", up: true },
    { v: "1,240",  l: "New Customers",    c: "+31%", up: true  },
    { v: "4.1%",   l: "Avg Churn",        c: "-0.6pp", up: true },
    { v: "$3,096", l: "Avg Revenue / User", c: "+9%", up: true },
    { v: "68",     l: "NPS Score",        c: "+5pts", up: true },
  ],

  monthly_revenue: {
    labels: ["Jul","Aug","Sep","Oct","Nov","Dec"],
    actual:  [280, 310, 340, 395, 420, 480],
    target:  [300, 310, 330, 370, 400, 440],
  },

  top_products: {
    headers: ["Product", "Revenue", "Units", "Growth", "Status"],
    rows: [
      ["Aura Pro",       "$1.24M", "2,480", "+28%", "Active"],
      ["Aura Team",      "$980K",  "420",   "+41%", "Active"],
      ["Aura Enterprise","$820K",  "68",    "+19%", "Active"],
      ["Aura Starter",   "$480K",  "4,800", "-4%",  "Sunset"],
      ["Aura API",       "$320K",  "N/A",   "+62%", "Beta"],
    ],
  },

  customer_segments: [
    { segment: "Enterprise",  count: 142,  arr: "$2.1M", nps: 72, churn: "1.8%" },
    { segment: "Mid-Market",  count: 698,  arr: "$1.2M", nps: 65, churn: "3.4%" },
    { segment: "SMB",         count: 3841, arr: "$540K", nps: 58, churn: "7.1%" },
  ],

  chat_history: [
    { id: "c1", title: "Q4 data deep-dive",       ts: "2024-12-31T10:22:00Z", pinned: true  },
    { id: "c2", title: "React component refactor", ts: "2024-12-31T08:15:00Z", pinned: false },
    { id: "c3", title: "Marketing email drafts",   ts: "2024-12-30T17:40:00Z", pinned: false },
    { id: "c4", title: "PostgreSQL query plan",    ts: "2024-12-30T11:05:00Z", pinned: false },
    { id: "c5", title: "Python async patterns",    ts: "2024-12-29T14:30:00Z", pinned: false },
    { id: "c6", title: "Competitor analysis",      ts: "2024-12-29T09:55:00Z", pinned: false },
  ],

  memory: [
    "Prefers TypeScript over JS",
    "Works at a B2B SaaS startup",
    "Timezone: UTC+5:30",
    "Uses Postgres + Redis stack",
    "Prefers concise bullet-point answers",
    "Currently working on Q1 planning",
  ],
};

// ─── AI RESPONSE ENGINE ────────────────────────────────────────────────────────

function buildAIResponse(message, tools) {
  const msg = message.toLowerCase();

  if (msg.includes("kpi") || msg.includes("summary") || msg.includes("overview") || msg.includes("performance")) {
    return {
      type: "multi",
      parts: [
        { type: "text", text: "Here is the Q4 performance overview. Revenue exceeded target by 12% with strong growth across all segments." },
        { type: "stats", stats: datasets.kpi_summary.slice(0, 3) },
        { type: "insight", insight: "Q4 closed strong with $3.84M — 18% YoY growth. APAC leads at +34% growth and lowest churn (2.8%). Recommend increasing APAC investment in Q1." },
      ],
    };
  }

  if (msg.includes("region") || msg.includes("breakdown") || msg.includes("table") || msg.includes("country")) {
    return {
      type: "multi",
      parts: [
        { type: "text", text: "Regional breakdown for Q4:" },
        { type: "table", ...datasets.regional_sales },
        { type: "insight", insight: "APAC over-performed target by 18% with the lowest churn. LATAM missed target by 9% — worth a deep-dive into churn drivers there." },
      ],
    };
  }

  if (msg.includes("product") || msg.includes("sku") || msg.includes("plan")) {
    return {
      type: "multi",
      parts: [
        { type: "text", text: "Here is the product performance breakdown for Q4:" },
        { type: "table", ...datasets.top_products },
        { type: "insight", insight: "Aura API grew 62% despite being in beta — worth fast-tracking GA. Aura Starter is declining; consider a migration path to Pro." },
      ],
    };
  }

  if (msg.includes("segment") || msg.includes("customer") || msg.includes("enterprise") || msg.includes("smb")) {
    const rows = datasets.customer_segments.map(s =>
      [s.segment, String(s.count), s.arr, s.nps.toString(), s.churn]
    );
    return {
      type: "multi",
      parts: [
        { type: "text", text: "Customer segment breakdown:" },
        { type: "table", headers: ["Segment", "Customers", "ARR", "NPS", "Churn"], rows },
        { type: "insight", insight: "Enterprise has the best NPS (72) and lowest churn (1.8%). Even modest enterprise expansion yields outsized ARR impact vs SMB volume." },
      ],
    };
  }

  if (msg.includes("revenue") || msg.includes("monthly") || msg.includes("trend") || msg.includes("chart")) {
    const d = datasets.monthly_revenue;
    const rows = d.labels.map((m, i) => [m, "$" + d.actual[i] + "K", "$" + d.target[i] + "K",
      d.actual[i] >= d.target[i] ? "✓ Beat" : "✗ Miss"]);
    return {
      type: "multi",
      parts: [
        { type: "text", text: "Monthly revenue vs target (H2 2024):" },
        { type: "table", headers: ["Month", "Actual", "Target", "Status"], rows },
        { type: "stats", stats: [
          { v: "$480K", l: "Dec revenue", c: "+14.3%", up: true },
          { v: "4 of 6", l: "Months beat target", c: "", up: true },
          { v: "+8.7%", l: "Avg beat margin", c: "when above", up: true },
        ]},
      ],
    };
  }

  if (msg.includes("churn") || msg.includes("retention")) {
    return {
      type: "multi",
      parts: [
        { type: "text", text: "Here is a Python function to calculate weighted churn rate across segments:" },
        {
          type: "code", lang: "python",
          code: `from dataclasses import dataclass
from typing import List, Dict

@dataclass
class SegmentData:
    name: str
    customers_start: int
    churned: int

def calc_churn(segments: List[SegmentData]) -> Dict[str, float]:
    """Calculate churn rate per segment and weighted average."""
    results = {}
    total_start, total_churned = 0, 0

    for s in segments:
        rate = round((s.churned / s.customers_start) * 100, 2)
        results[s.name] = rate
        total_start += s.customers_start
        total_churned += s.churned

    results["weighted_avg"] = round(
        (total_churned / total_start) * 100, 2
    )
    return results

# Example with Q4 data
data = [
    SegmentData("Enterprise",  142,  int(142  * 0.018)),
    SegmentData("Mid-Market",  698,  int(698  * 0.034)),
    SegmentData("SMB",        3841,  int(3841 * 0.071)),
]
print(calc_churn(data))
# → {'Enterprise': 1.8, 'Mid-Market': 3.4, 'SMB': 7.04, 'weighted_avg': 6.01}`,
        },
        { type: "insight", insight: "Weighted churn is ~6% but heavily skewed by SMB. Enterprise churn at 1.8% is best-in-class. Reducing SMB churn by 1pp would add ~$135K ARR annually." },
      ],
    };
  }

  if (msg.includes("code") || msg.includes("function") || msg.includes("python") || msg.includes("typescript") || msg.includes("sql")) {
    return {
      type: "multi",
      parts: [
        { type: "text", text: "Here is a clean TypeScript implementation for querying your sales data:" },
        {
          type: "code", lang: "typescript",
          code: `interface SalesRecord {
  region: string;
  revenue: number;
  growth: number;
  churn: number;
}

async function fetchRegionalSales(): Promise<SalesRecord[]> {
  const res = await fetch("/api/data/regional_sales");
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  const data = await res.json();
  return data.rows.map((r: string[]) => ({
    region:  r[0],
    revenue: parseFloat(r[1].replace(/[$MK]/g, "")) * (r[1].includes("M") ? 1000 : 1),
    growth:  parseFloat(r[3]),
    churn:   parseFloat(r[4]),
  }));
}

// Sort by growth descending
const ranked = (await fetchRegionalSales())
  .sort((a, b) => b.growth - a.growth);

console.log("Top region:", ranked[0].region);`,
        },
      ],
    };
  }

  const generic = [
    { type: "text", text: "Great question. Based on the Q4 dataset I have loaded, the key signal is that high-retention segments (Enterprise, APAC) are driving disproportionate revenue growth. Want me to drill into any specific metric or segment?" },
    { type: "multi", parts: [
      { type: "text", text: "Here is a quick snapshot of where things stand:" },
      { type: "stats", stats: datasets.kpi_summary.slice(0, 3) },
    ]},
    { type: "insight", insight: "Based on the patterns across all Q4 data: your best growth lever is Enterprise expansion in APAC. Low churn + high NPS + above-target growth makes it the highest-confidence bet for Q1 investment." },
  ];

  return generic[Math.floor(Math.random() * generic.length)];
}

// ─── ROUTES ───────────────────────────────────────────────────────────────────

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", ts: new Date().toISOString(), version: "2.0.0" });
});

app.get("/api/data/:dataset", (req, res) => {
  const ds = datasets[req.params.dataset];
  if (!ds) return res.status(404).json({ error: "Dataset not found", available: Object.keys(datasets) });
  res.json(ds);
});

app.get("/api/data", (req, res) => {
  res.json({ datasets: Object.keys(datasets), count: Object.keys(datasets).length });
});

app.get("/api/chats", (req, res) => {
  res.json(datasets.chat_history);
});

app.get("/api/memory", (req, res) => {
  res.json(datasets.memory);
});

app.get("/api/kpis", (req, res) => {
  res.json(datasets.kpi_summary);
});

app.post("/api/chat", (req, res) => {
  const { message, tools = [], history = [] } = req.body;
  if (!message) return res.status(400).json({ error: "message is required" });

  const thinkMs = 600 + Math.random() * 800;

  setTimeout(() => {
    const reply = buildAIResponse(message, tools);
    const tokens = Math.floor(message.length * 1.3 + 120 + Math.random() * 80);

    res.json({
      role: "ai",
      ...reply,
      meta: {
        model: "aura-ultra",
        tokens_used: tokens,
        latency_ms: Math.floor(thinkMs),
        tools_invoked: tools.filter(Boolean),
        ts: new Date().toISOString(),
      },
    });
  }, thinkMs);
});

app.post("/api/chat/stream", (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: "message is required" });

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const reply = buildAIResponse(message, []);
  const text = reply.type === "text" ? reply.text
    : reply.type === "multi" ? reply.parts.filter(p => p.type === "text").map(p => p.text).join(" ")
    : "Here is what I found based on your query.";

  const words = text.split(" ");
  let i = 0;

  const interval = setInterval(() => {
    if (i < words.length) {
      res.write(`data: ${JSON.stringify({ token: words[i] + " " })}\n\n`);
      i++;
    } else {
      res.write(`data: ${JSON.stringify({ done: true, full: reply })}\n\n`);
      clearInterval(interval);
      res.end();
    }
  }, 55);
});

// ─── START ────────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n🚀 Aura backend running at http://localhost:${PORT}`);
  console.log(`\n  API Endpoints:`);
  console.log(`  GET  /api/health`);
  console.log(`  GET  /api/data                  → list all datasets`);
  console.log(`  GET  /api/data/:dataset          → get dataset by name`);
  console.log(`  GET  /api/chats                  → chat history`);
  console.log(`  GET  /api/memory                 → user memory items`);
  console.log(`  GET  /api/kpis                   → KPI summary cards`);
  console.log(`  POST /api/chat                   → { message, tools[], history[] }`);
  console.log(`  POST /api/chat/stream            → SSE token streaming`);
  console.log(`\n  Available datasets:`);
  console.log(`  regional_sales | kpi_summary | monthly_revenue`);
  console.log(`  top_products | customer_segments | chat_history | memory\n`);
});
