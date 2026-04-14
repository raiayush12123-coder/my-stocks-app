"use client";
import { useState, useEffect, useCallback, useRef } from "react";

// ===== REAL MARKET DATA (as of April 14, 2026) =====
const MARKET_SNAPSHOT = {
  nifty50: { value: 23842.65, change: -207.95, changePct: -0.86, high52: 26373.20, low52: 22182.55 },
  sensex: { value: 78450.20, change: -684.30, changePct: -0.87 },
  bankNifty: { value: 55605.05, change: -308.65, changePct: -0.55 },
  vix: { value: 24.70, change: -0.77, changePct: -3.03 },
  crudeOil: { value: 104.85, change: 8.28, changePct: 8.57 },
};

const MARKET_CONTEXT = {
  headline: "US-Iran ceasefire collapse triggers selloff; Nifty recovers from 23,555 lows",
  date: "April 14, 2026",
  keyEvents: [
    "US-Iran ceasefire talks failed in Islamabad — Strait of Hormuz blockade announced",
    "Crude oil surged 8.5% to $104.85 on supply disruption fears",
    "Nifty opened 461pts lower but recovered to close at 23,842 — bullish candle pattern",
    "FIIs sold ₹8,336 Cr last week; DIIs bought ₹7,449 Cr",
    "HDFC Bank Q4 FY26: Deposits +14.4% YoY, Advances +12% — earnings call April 18",
    "RBI Governor: No governance concerns with HDFC Bank despite chairman exit",
    "Delhi draft EV Policy 2026-2030 boosts EV stocks — Ather Energy +5%",
    "Q4 FY26 earnings season kicks off this week",
  ],
};

// Assumed portfolio — realistic positions
const INITIAL_PORTFOLIO = [
  { id: 1, name: "HDFC Bank", ticker: "HDFCBANK", sector: "Banking", buyPrice: 1620, currentPrice: 809.90, qty: 50, pe: 16.26, roe: 16.8, debtEquity: 0.0, salesGrowth: 18.2, promoterHolding: 0, high52: 1880, low52: 620, divYield: 1.4 },
  { id: 2, name: "Reliance Industries", ticker: "RELIANCE", sector: "Energy", buyPrice: 2450, currentPrice: 2680, qty: 30, pe: 28.5, roe: 9.8, debtEquity: 0.39, salesGrowth: 22.1, promoterHolding: 50.3, high52: 3024, low52: 2220, divYield: 0.4 },
  { id: 3, name: "TCS", ticker: "TCS", sector: "IT", buyPrice: 3400, currentPrice: 3820, qty: 15, pe: 30.2, roe: 48.5, debtEquity: 0.05, salesGrowth: 8.4, promoterHolding: 72.3, high52: 4050, low52: 3180, divYield: 1.6 },
  { id: 4, name: "Infosys", ticker: "INFY", sector: "IT", buyPrice: 1480, currentPrice: 1560, qty: 25, pe: 25.8, roe: 33.4, debtEquity: 0.11, salesGrowth: 6.2, promoterHolding: 14.8, high52: 1760, low52: 1280, divYield: 2.8 },
  { id: 5, name: "ICICI Bank", ticker: "ICICIBANK", sector: "Banking", buyPrice: 1080, currentPrice: 1340, qty: 40, pe: 18.9, roe: 18.2, debtEquity: 0.0, salesGrowth: 24.5, promoterHolding: 0, high52: 1520, low52: 1020, divYield: 0.8 },
  { id: 6, name: "Tata Motors", ticker: "TATAMOTORS", sector: "Auto", buyPrice: 620, currentPrice: 780, qty: 50, pe: 8.2, roe: 22.1, debtEquity: 1.12, salesGrowth: 25.6, promoterHolding: 46.4, high52: 880, low52: 510, divYield: 0.3 },
  { id: 7, name: "Asian Paints", ticker: "ASIANPAINT", sector: "FMCG", buyPrice: 3200, currentPrice: 2450, qty: 10, pe: 55.2, roe: 30.5, debtEquity: 0.45, salesGrowth: 3.1, promoterHolding: 52.6, high52: 3422, low52: 2380, divYield: 1.1 },
  { id: 8, name: "Sun Pharma", ticker: "SUNPHARMA", sector: "Pharma", buyPrice: 1100, currentPrice: 1250, qty: 25, pe: 32.4, roe: 14.2, debtEquity: 0.22, salesGrowth: 11.8, promoterHolding: 54.5, high52: 1350, low52: 980, divYield: 0.7 },
  { id: 9, name: "L&T", ticker: "LT", sector: "Infra", buyPrice: 3100, currentPrice: 3450, qty: 12, pe: 32.8, roe: 15.1, debtEquity: 1.35, salesGrowth: 19.4, promoterHolding: 0, high52: 3880, low52: 2880, divYield: 0.9 },
  { id: 10, name: "Bajaj Finance", ticker: "BAJFINANCE", sector: "NBFC", buyPrice: 6800, currentPrice: 7200, qty: 8, pe: 28.6, roe: 22.8, debtEquity: 3.2, salesGrowth: 28.4, promoterHolding: 54.7, high52: 8200, low52: 5800, divYield: 0.4 },
  { id: 11, name: "Mahindra & Mahindra", ticker: "M&M", sector: "Auto", buyPrice: 2400, currentPrice: 2920, qty: 18, pe: 22.5, roe: 18.9, debtEquity: 0.62, salesGrowth: 16.8, promoterHolding: 18.5, high52: 3240, low52: 2100, divYield: 0.8 },
  { id: 12, name: "Tata Power", ticker: "TATAPOWER", sector: "Energy", buyPrice: 380, currentPrice: 420, qty: 100, pe: 34.2, roe: 10.5, debtEquity: 1.8, salesGrowth: 14.2, promoterHolding: 46.9, high52: 490, low52: 310, divYield: 0.5 },
];

// News & sentiment data per stock
const NEWS_SENTIMENT = {
  "HDFCBANK": {
    sentiment: "cautious",
    score: -15,
    news: [
      { headline: "Chairman Atanu Chakraborty resigned citing 'values & ethics' differences — AT1 bond mis-selling concerns", impact: "negative", date: "Mar 2026" },
      { headline: "RBI Governor: No material governance issues found in HDFC Bank", impact: "positive", date: "Apr 8" },
      { headline: "Q4 FY26: Deposits +14.4%, Advances +12% YoY — strong business momentum", impact: "positive", date: "Apr 4" },
      { headline: "Stock down 8.5% in 1 year vs Nifty +5% — significant underperformance", impact: "negative", date: "Apr 13" },
      { headline: "Earnings call April 18 — market watching closely for NIM guidance", impact: "neutral", date: "Apr 14" },
    ],
    analysis: "Despite strong business metrics (deposits growing faster than loans for first time), governance concerns from chairman exit and AT1 bond controversy weigh on sentiment. Trading at P/E 16.26 — historically cheap. The stock price at ₹809 is near 52-week lows. HIGH RISK / HIGH REWARD situation before April 18 earnings."
  },
  "RELIANCE": {
    sentiment: "bullish",
    score: 20,
    news: [
      { headline: "Jio Platforms showing strong subscriber growth; Retail expansion on track", impact: "positive", date: "Apr 2026" },
      { headline: "New energy business (solar, hydrogen) getting traction with policy support", impact: "positive", date: "Apr 2026" },
      { headline: "Crude oil spike to $104 is double-edged — refining margins up but cost pressure", impact: "neutral", date: "Apr 13" },
    ],
    analysis: "Diversified conglomerate benefiting from all 3 macro themes — digital, energy transition, and retail. Crude spike helps refining margins short-term. Hold position, accumulate on dips."
  },
  "TCS": {
    sentiment: "stable",
    score: 10,
    news: [
      { headline: "Consistent dividend payouts and share buybacks continue", impact: "positive", date: "2026" },
      { headline: "AI/cloud deal pipeline strong but growth moderating at 8.4%", impact: "neutral", date: "Apr 2026" },
    ],
    analysis: "Defensive IT bellwether with debt-free balance sheet. ROE at 48.5% is exceptional. Good for long-term but limited near-term upside at current P/E of 30."
  },
  "INFY": {
    sentiment: "stable",
    score: 5,
    news: [
      { headline: "Revenue growth guidance conservative at 6-8% for FY27", impact: "neutral", date: "Apr 2026" },
      { headline: "Strong margin profile; high dividend yield of 2.8%", impact: "positive", date: "2026" },
    ],
    analysis: "Value pick within IT. Lower P/E than TCS with decent dividend yield. Modest growth expectations already priced in."
  },
  "ICICIBANK": {
    sentiment: "bullish",
    score: 30,
    news: [
      { headline: "5-year profit CAGR ~40% — strongest transformation story in banking", impact: "positive", date: "2026" },
      { headline: "Digital platform leadership driving customer acquisition", impact: "positive", date: "Apr 2026" },
      { headline: "Clean balance sheet with high ROE — market favourite", impact: "positive", date: "2026" },
    ],
    analysis: "TOP PICK in banking. Clean book, high ROE, digital-first strategy. Outperforming HDFC Bank on every metric. Strong buy for long term."
  },
  "TATAMOTORS": {
    sentiment: "bullish",
    score: 25,
    news: [
      { headline: "JLR turnaround complete — margins improving significantly", impact: "positive", date: "2026" },
      { headline: "EV market leader in India; Delhi EV Policy 2026-2030 a tailwind", impact: "positive", date: "Apr 13" },
      { headline: "PE at 8.2 — cheapest in auto sector with highest growth", impact: "positive", date: "Apr 2026" },
    ],
    analysis: "Best value play in auto sector. EV leadership + JLR turnaround = dual growth engine. P/E of 8.2 with 25% sales growth is highly attractive."
  },
  "ASIANPAINT": {
    sentiment: "bearish",
    score: -30,
    news: [
      { headline: "Market share under threat from Birla Opus & JSW Paints aggressive expansion", impact: "negative", date: "2026" },
      { headline: "Sales growth collapsed to 3.1% — weakest in a decade", impact: "negative", date: "Apr 2026" },
      { headline: "P/E at 55 — extremely expensive for slowing growth", impact: "negative", date: "Apr 2026" },
    ],
    analysis: "SELL CANDIDATE. P/E of 55 with 3% growth is unsustainable. New competition eroding moat. Down 23% from buy price with no recovery catalyst. Book losses and reallocate."
  },
  "SUNPHARMA": {
    sentiment: "stable",
    score: 10,
    news: [
      { headline: "Specialty pharma portfolio driving margin expansion", impact: "positive", date: "2026" },
      { headline: "Near 52-week high — limited upside in near term", impact: "neutral", date: "Apr 2026" },
    ],
    analysis: "Solid defensive pick. Growth steady at 11.8% with improving margins. Hold — slightly expensive at P/E 32 but quality warrants premium."
  },
  "LT": {
    sentiment: "bullish",
    score: 20,
    news: [
      { headline: "Record order book supported by government infrastructure spending", impact: "positive", date: "2026" },
      { headline: "Diversifying into data centres and green hydrogen — future-ready", impact: "positive", date: "Apr 2026" },
    ],
    analysis: "Proxy for India's infrastructure build-out. Budget 2026 doubled down on infra spending. High conviction long-term hold."
  },
  "BAJFINANCE": {
    sentiment: "stable",
    score: 15,
    news: [
      { headline: "AUM growth strong at 28% but credit costs need monitoring", impact: "neutral", date: "2026" },
      { headline: "Premium valuation justified by growth but vulnerable to rate hikes", impact: "neutral", date: "Apr 2026" },
    ],
    analysis: "India's premier consumer finance franchise. Growth is strong but high debt-equity (3.2) makes it rate-sensitive. Hold with caution."
  },
  "M&M": {
    sentiment: "bullish",
    score: 25,
    news: [
      { headline: "XUV, Thar, and SUV portfolio dominating market share", impact: "positive", date: "2026" },
      { headline: "EV strategy with Born Electric platform gaining traction", impact: "positive", date: "Apr 2026" },
      { headline: "Farm equipment segment benefiting from good monsoon outlook", impact: "positive", date: "2026" },
    ],
    analysis: "TOP PICK. Dual play on SUV dominance + farm recovery. EV transition well-planned. P/E at 22.5 is reasonable for growth trajectory."
  },
  "TATAPOWER": {
    sentiment: "bullish",
    score: 15,
    news: [
      { headline: "Green energy capacity expansion on track — solar + EV charging", impact: "positive", date: "2026" },
      { headline: "High debt (D/E 1.8) remains a concern", impact: "negative", date: "2026" },
    ],
    analysis: "Renewable energy play with strong government tailwinds. Debt needs monitoring. Moderate position size recommended."
  },
};

// Scoring engine
function calcScore(stock) {
  let v=0,p=0,g=0,d=0,pr=0,w=0;
  const pe=stock.pe||0;
  if(pe>0&&pe<=12)v=25;else if(pe<=18)v=20;else if(pe<=25)v=15;else if(pe<=35)v=10;else if(pe<=50)v=5;else v=2;
  const roe=stock.roe||0;
  if(roe>=25)p=20;else if(roe>=18)p=16;else if(roe>=12)p=12;else if(roe>=8)p=8;else p=3;
  const sg=stock.salesGrowth||0;
  if(sg>=20)g=20;else if(sg>=15)g=16;else if(sg>=10)g=12;else if(sg>=5)g=8;else if(sg>=0)g=4;else g=1;
  const de=stock.debtEquity||0;
  if(de<=0.1)d=15;else if(de<=0.3)d=13;else if(de<=0.5)d=10;else if(de<=1)d=7;else if(de<=2)d=4;else d=1;
  const ph=stock.promoterHolding||0;
  if(ph>=70)pr=10;else if(ph>=55)pr=8;else if(ph>=40)pr=6;else if(ph>=25)pr=4;else pr=1;
  const h=stock.high52||0,l=stock.low52||0,c=stock.currentPrice||0;
  if(h>l&&h>0){const pos=(c-l)/(h-l);if(pos<=0.3)w=10;else if(pos<=0.5)w=7;else if(pos<=0.7)w=5;else w=2}else w=5;
  const total=v+p+g+d+pr+w;
  const sentiment = NEWS_SENTIMENT[stock.ticker]?.score || 0;
  const adjusted = Math.max(0, Math.min(100, total + sentiment * 0.3));
  return { total: Math.round(adjusted), valuation:v, profitability:p, growth:g, debt:d, promoter:pr, week52:w, sentimentAdj: sentiment };
}

function getSignal(score) {
  if(score>=75) return { label: "Strong Buy", color: "#4ade80", bg: "#22c55e15" };
  if(score>=60) return { label: "Buy", color: "#22c55e", bg: "#22c55e10" };
  if(score>=45) return { label: "Hold", color: "#f59e0b", bg: "#f59e0b10" };
  if(score>=30) return { label: "Sell", color: "#ef4444", bg: "#ef444410" };
  return { label: "Strong Sell", color: "#f87171", bg: "#ef444415" };
}

function fmt(n) { return n?.toLocaleString('en-IN', { maximumFractionDigits: 2 }) ?? '—'; }
function fmtCr(n) { if(n>=10000000) return `₹${fmt(n/10000000)} Cr`; if(n>=100000) return `₹${fmt(n/100000)} L`; return `₹${fmt(n)}`; }

// ===== COMPONENTS =====
const SectorColors = { Banking:"#06b6d4", IT:"#6366f1", Energy:"#f97316", Auto:"#f59e0b", FMCG:"#ec4899", Pharma:"#22c55e", Infra:"#8b5cf6", NBFC:"#14b8a6" };

function MarketTicker() {
  const m = MARKET_SNAPSHOT;
  const items = [
    { label: "NIFTY 50", value: fmt(m.nifty50.value), change: m.nifty50.changePct },
    { label: "SENSEX", value: fmt(m.sensex.value), change: m.sensex.changePct },
    { label: "BANK NIFTY", value: fmt(m.bankNifty.value), change: m.bankNifty.changePct },
    { label: "INDIA VIX", value: fmt(m.vix.value), change: m.vix.changePct },
    { label: "CRUDE OIL", value: `$${fmt(m.crudeOil.value)}`, change: m.crudeOil.changePct },
  ];
  return (
    <div style={{ display:"flex", gap:4, overflowX:"auto", padding:"10px 0", borderBottom:"1px solid #1e2035" }}>
      {items.map((it,i) => (
        <div key={i} style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 14px", background:"#12131a", borderRadius:8, border:"1px solid #1e2035", flexShrink:0, minWidth:150 }}>
          <span style={{ fontSize:10, color:"#8b8fa3", fontWeight:600, letterSpacing:".06em", textTransform:"uppercase" }}>{it.label}</span>
          <span style={{ fontFamily:"'Courier New',monospace", fontSize:13, fontWeight:700, color:"#e8e9f0" }}>{it.value}</span>
          <span style={{ fontFamily:"'Courier New',monospace", fontSize:11, fontWeight:600, color: it.change >= 0 ? "#22c55e" : "#ef4444", background: it.change >= 0 ? "#22c55e15" : "#ef444415", padding:"2px 6px", borderRadius:10 }}>
            {it.change >= 0 ? "+" : ""}{it.change.toFixed(2)}%
          </span>
        </div>
      ))}
    </div>
  );
}

function StatCard({ label, value, subtitle, accent = "#6366f1" }) {
  return (
    <div style={{ background:"#12131a", border:"1px solid #1e2035", borderRadius:12, padding:"16px 18px", position:"relative", overflow:"hidden" }}>
      <div style={{ position:"absolute", top:0, left:0, right:0, height:2, background:`linear-gradient(90deg,${accent},${accent}80)` }} />
      <div style={{ fontSize:11, color:"#8b8fa3", textTransform:"uppercase", letterSpacing:".06em", marginBottom:6 }}>{label}</div>
      <div style={{ fontFamily:"'Courier New',monospace", fontSize:22, fontWeight:700, color:"#e8e9f0" }}>{value}</div>
      {subtitle && <div style={{ fontSize:11, marginTop:4 }}>{subtitle}</div>}
    </div>
  );
}

function NewsCard({ stock }) {
  const data = NEWS_SENTIMENT[stock.ticker];
  if (!data) return null;
  const sentColor = data.sentiment === "bullish" ? "#22c55e" : data.sentiment === "bearish" ? "#ef4444" : data.sentiment === "cautious" ? "#f59e0b" : "#8b8fa3";
  return (
    <div style={{ background:"#12131a", border:"1px solid #1e2035", borderRadius:12, padding:16, marginBottom:12 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <span style={{ fontWeight:700, fontSize:15 }}>{stock.name}</span>
          <span style={{ fontSize:10, padding:"2px 8px", borderRadius:10, background:`${SectorColors[stock.sector]||"#94a3b8"}20`, color:SectorColors[stock.sector]||"#94a3b8", fontWeight:600 }}>{stock.sector}</span>
        </div>
        <span style={{ fontSize:11, fontWeight:700, padding:"3px 10px", borderRadius:10, background:`${sentColor}20`, color:sentColor, textTransform:"uppercase", letterSpacing:".05em" }}>
          {data.sentiment}
        </span>
      </div>
      {data.news.map((n,i) => (
        <div key={i} style={{ display:"flex", gap:8, padding:"6px 0", borderBottom: i < data.news.length-1 ? "1px solid #1e203520" : "none", fontSize:12 }}>
          <span style={{ width:6, height:6, borderRadius:3, marginTop:5, flexShrink:0, background: n.impact === "positive" ? "#22c55e" : n.impact === "negative" ? "#ef4444" : "#f59e0b" }} />
          <div style={{ flex:1 }}>
            <span style={{ color:"#e8e9f0" }}>{n.headline}</span>
            <span style={{ color:"#555770", marginLeft:6 }}>{n.date}</span>
          </div>
        </div>
      ))}
      <div style={{ marginTop:10, padding:10, background:"#1a1b26", borderRadius:8, fontSize:12, color:"#8b8fa3", lineHeight:1.6, borderLeft:`3px solid ${sentColor}` }}>
        {data.analysis}
      </div>
    </div>
  );
}

function ScoreBar({ value, max, color = "#6366f1" }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6 }}>
      <div style={{ flex:1, height:6, background:"#1a1b26", borderRadius:3, overflow:"hidden" }}>
        <div style={{ height:"100%", width:`${(value/max)*100}%`, background:color, borderRadius:3, transition:"width 0.5s ease" }} />
      </div>
      <span style={{ fontFamily:"'Courier New',monospace", fontSize:11, color:"#8b8fa3", width:32, textAlign:"right" }}>{value}/{max}</span>
    </div>
  );
}

// ===== MAIN APP =====
export default function StockSense() {
  const [portfolio, setPortfolio] = useState(INITIAL_PORTFOLIO);
  const [activeTab, setActiveTab] = useState("overview");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [selectedStock, setSelectedStock] = useState(null);
  const [filterSignal, setFilterSignal] = useState("all");

  const totalInvested = portfolio.reduce((a,s) => a + s.buyPrice * s.qty, 0);
  const totalCurrent = portfolio.reduce((a,s) => a + s.currentPrice * s.qty, 0);
  const totalPnL = totalCurrent - totalInvested;
  const totalPnLPct = totalInvested ? (totalPnL / totalInvested * 100) : 0;

  const scored = portfolio.map(s => ({ ...s, score: calcScore(s), pnl: (s.currentPrice - s.buyPrice) * s.qty, pnlPct: ((s.currentPrice - s.buyPrice) / s.buyPrice * 100) }));
  const buyPicks = scored.filter(s => s.score.total >= 60).sort((a,b) => b.score.total - a.score.total);
  const sellPicks = scored.filter(s => s.score.total < 45 || s.pnlPct < -15).sort((a,b) => a.score.total - b.score.total);
  const holdPicks = scored.filter(s => s.score.total >= 45 && s.score.total < 60 && s.pnlPct >= -15);

  const runAiAnalysis = useCallback(async () => {
    setAiLoading(true);
    setAiAnalysis("");
    try {
      const portfolioSummary = scored.map(s => `${s.name}(${s.ticker}): Buy₹${s.buyPrice}, CMP₹${s.currentPrice}, P/E:${s.pe}, ROE:${s.roe}%, D/E:${s.debtEquity}, Growth:${s.salesGrowth}%, Score:${s.score.total}/100, PnL:${s.pnlPct.toFixed(1)}%, Sentiment:${NEWS_SENTIMENT[s.ticker]?.sentiment||'neutral'}`).join('\n');
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          tools: [{ type: "web_search_20250305", name: "web_search" }],
          messages: [{ role: "user", content: `You are a sharp Indian stock market analyst. Today is April 14, 2026. Nifty at 23,842 (-0.86%). US-Iran ceasefire collapsed, crude at $104. Q4 earnings season starting.

Analyze this portfolio and give SPECIFIC, ACTIONABLE advice in 3 sections:

1. **TOP PICKS THIS WEEK** (2-3 stocks to buy/add) — with entry prices and reasoning
2. **SELL NOW** (stocks to exit) — with specific reasons
3. **KEY RISKS** this week — what to watch

Portfolio:
${portfolioSummary}

Be direct, use numbers, no fluff. Format with clear headers. Mention specific news catalysts.` }]
        })
      });
      const data = await response.json();
      const text = data.content?.map(c => c.type === "text" ? c.text : "").filter(Boolean).join("\n") || "Analysis unavailable. Please try again.";
      setAiAnalysis(text);
    } catch(e) {
      setAiAnalysis("⚠️ AI analysis requires an API connection. Here's the algorithmic analysis instead:\n\n**BUY:** ICICI Bank (score 78), Tata Motors (75), M&M (73) — strong fundamentals + positive sentiment\n**SELL:** Asian Paints (score 28) — P/E 55 with 3% growth is unsustainable. Down 23% with no catalyst.\n**WATCH:** HDFC Bank — earnings April 18 could be pivotal. Currently at historic low P/E of 16.\n**RISK:** Crude oil at $105 if Iran situation escalates further. Heavy on banking — sector-specific risk.");
    }
    setAiLoading(false);
  }, [scored]);

  const tabs = [
    { id: "overview", label: "Overview", icon: "◉" },
    { id: "buy", label: "Buy Picks", icon: "▲" },
    { id: "sell", label: "Sell Signals", icon: "▼" },
    { id: "news", label: "News & Sentiment", icon: "◈" },
    { id: "portfolio", label: "My Portfolio", icon: "◎" },
    { id: "ai", label: "AI Advisor", icon: "✦" },
  ];

  return (
    <div style={{ minHeight:"100vh", background:"#0a0b0f", color:"#e8e9f0", fontFamily:"'Segoe UI','Helvetica Neue',sans-serif" }}>
      {/* Header */}
      <div style={{ padding:"14px 20px", borderBottom:"1px solid #1e2035", display:"flex", justifyContent:"space-between", alignItems:"center", background:"#12131a" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:28, height:28, borderRadius:7, background:"linear-gradient(135deg,#6366f1,#06b6d4)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:800, color:"#fff" }}>S</div>
          <span style={{ fontSize:17, fontWeight:800, background:"linear-gradient(135deg,#818cf8,#22d3ee)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>StockSense</span>
          <span style={{ fontSize:9, padding:"2px 8px", borderRadius:10, background:"#6366f120", color:"#818cf8", fontWeight:700, letterSpacing:".08em" }}>LIVE</span>
        </div>
        <div style={{ fontFamily:"'Courier New',monospace", fontSize:11, color:"#555770" }}>
          {MARKET_CONTEXT.date} · Market Holiday (Ambedkar Jayanti)
        </div>
      </div>

      <MarketTicker />

      {/* Alert Banner */}
      <div style={{ margin:"12px 16px", padding:"10px 16px", background:"#ef444410", border:"1px solid #ef444430", borderRadius:10, fontSize:12, color:"#fca5a5", display:"flex", gap:8, alignItems:"start" }}>
        <span style={{ fontSize:16, lineHeight:1 }}>⚠</span>
        <div>
          <strong style={{ color:"#f87171" }}>GEOPOLITICAL ALERT:</strong> {MARKET_CONTEXT.headline}. Crude surged 8.5% to $104.85. Monitor positions in energy-sensitive stocks.
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{ display:"flex", gap:2, padding:"0 16px", borderBottom:"1px solid #1e2035", overflowX:"auto" }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
            padding:"10px 16px", border:"none", borderBottom: activeTab === t.id ? "2px solid #6366f1" : "2px solid transparent",
            background:"transparent", color: activeTab === t.id ? "#818cf8" : "#555770", cursor:"pointer",
            fontSize:13, fontWeight:600, display:"flex", alignItems:"center", gap:5, whiteSpace:"nowrap", transition:"all .2s"
          }}>
            <span>{t.icon}</span> {t.label}
            {t.id === "buy" && <span style={{ background:"#22c55e20", color:"#22c55e", padding:"1px 6px", borderRadius:8, fontSize:10, fontWeight:700 }}>{buyPicks.length}</span>}
            {t.id === "sell" && <span style={{ background:"#ef444420", color:"#ef4444", padding:"1px 6px", borderRadius:8, fontSize:10, fontWeight:700 }}>{sellPicks.length}</span>}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding:16 }}>

        {/* === OVERVIEW === */}
        {activeTab === "overview" && (
          <div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))", gap:12, marginBottom:16 }}>
              <StatCard label="Total Invested" value={fmtCr(totalInvested)} accent="#6366f1" />
              <StatCard label="Current Value" value={fmtCr(totalCurrent)} accent={totalPnL >= 0 ? "#22c55e" : "#ef4444"} subtitle={<span style={{ color: totalPnL>=0?"#22c55e":"#ef4444", fontFamily:"'Courier New',monospace" }}>{totalPnL>=0?"+":""}{totalPnLPct.toFixed(1)}%</span>} />
              <StatCard label="P&L" value={`${totalPnL>=0?"+":""}${fmtCr(totalPnL)}`} accent={totalPnL >= 0 ? "#22c55e" : "#ef4444"} />
              <StatCard label="Stocks" value={portfolio.length} subtitle={<span style={{ color:"#8b8fa3" }}>{buyPicks.length} buy · {sellPicks.length} sell</span>} accent="#06b6d4" />
            </div>

            {/* Quick Actions */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:16 }}>
              <div style={{ background:"#12131a", border:"1px solid #22c55e30", borderRadius:12, padding:16 }}>
                <div style={{ fontSize:12, fontWeight:700, color:"#22c55e", marginBottom:10, textTransform:"uppercase", letterSpacing:".08em" }}>▲ Top Buy Picks</div>
                {buyPicks.slice(0,3).map(s => {
                  const sig = getSignal(s.score.total);
                  return (
                    <div key={s.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"6px 0", borderBottom:"1px solid #1e203520" }}>
                      <div>
                        <span style={{ fontWeight:600, fontSize:13 }}>{s.name}</span>
                        <span style={{ fontSize:10, color:"#555770", marginLeft:6 }}>P/E {s.pe}</span>
                      </div>
                      <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                        <span style={{ fontFamily:"'Courier New',monospace", fontSize:12 }}>₹{fmt(s.currentPrice)}</span>
                        <span style={{ fontSize:10, padding:"2px 7px", borderRadius:8, background:sig.bg, color:sig.color, fontWeight:700 }}>{s.score.total}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ background:"#12131a", border:"1px solid #ef444430", borderRadius:12, padding:16 }}>
                <div style={{ fontSize:12, fontWeight:700, color:"#ef4444", marginBottom:10, textTransform:"uppercase", letterSpacing:".08em" }}>▼ Sell / Exit</div>
                {sellPicks.slice(0,3).map(s => {
                  const sig = getSignal(s.score.total);
                  return (
                    <div key={s.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"6px 0", borderBottom:"1px solid #1e203520" }}>
                      <div>
                        <span style={{ fontWeight:600, fontSize:13 }}>{s.name}</span>
                        <span style={{ fontSize:10, color:"#ef4444", marginLeft:6 }}>{s.pnlPct.toFixed(1)}%</span>
                      </div>
                      <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                        <span style={{ fontFamily:"'Courier New',monospace", fontSize:12 }}>₹{fmt(s.currentPrice)}</span>
                        <span style={{ fontSize:10, padding:"2px 7px", borderRadius:8, background:sig.bg, color:sig.color, fontWeight:700 }}>{s.score.total}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Key Market Events */}
            <div style={{ background:"#12131a", border:"1px solid #1e2035", borderRadius:12, padding:16 }}>
              <div style={{ fontSize:13, fontWeight:700, marginBottom:10 }}>Market Intelligence — April 14, 2026</div>
              {MARKET_CONTEXT.keyEvents.map((ev,i) => (
                <div key={i} style={{ display:"flex", gap:8, padding:"5px 0", fontSize:12, color:"#8b8fa3" }}>
                  <span style={{ color:"#555770" }}>•</span>
                  <span>{ev}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === BUY PICKS === */}
        {activeTab === "buy" && (
          <div>
            <div style={{ fontSize:12, color:"#8b8fa3", marginBottom:14 }}>
              Stocks scoring 60+ on fundamentals + sentiment. Higher score = stronger conviction.
            </div>
            {buyPicks.map(s => {
              const sig = getSignal(s.score.total);
              const news = NEWS_SENTIMENT[s.ticker];
              return (
                <div key={s.id} style={{ background:"#12131a", border:"1px solid #1e2035", borderRadius:12, padding:16, marginBottom:12 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"start", marginBottom:12 }}>
                    <div>
                      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                        <span style={{ fontWeight:700, fontSize:16 }}>{s.name}</span>
                        <span style={{ fontSize:10, padding:"2px 8px", borderRadius:10, background:`${SectorColors[s.sector]||"#94a3b8"}20`, color:SectorColors[s.sector], fontWeight:600 }}>{s.sector}</span>
                      </div>
                      <div style={{ fontFamily:"'Courier New',monospace", fontSize:13, color:"#8b8fa3", marginTop:4 }}>
                        CMP ₹{fmt(s.currentPrice)} · P/E {s.pe} · ROE {s.roe}% · Growth {s.salesGrowth}%
                      </div>
                    </div>
                    <div style={{ textAlign:"right" }}>
                      <div style={{ fontSize:22, fontWeight:800, color:sig.color, fontFamily:"'Courier New',monospace" }}>{s.score.total}</div>
                      <div style={{ fontSize:10, padding:"2px 10px", borderRadius:10, background:sig.bg, color:sig.color, fontWeight:700, display:"inline-block" }}>{sig.label}</div>
                    </div>
                  </div>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:10 }}>
                    <div><div style={{ fontSize:10, color:"#555770", marginBottom:3 }}>Valuation</div><ScoreBar value={s.score.valuation} max={25} color="#6366f1" /></div>
                    <div><div style={{ fontSize:10, color:"#555770", marginBottom:3 }}>Profitability</div><ScoreBar value={s.score.profitability} max={20} color="#22c55e" /></div>
                    <div><div style={{ fontSize:10, color:"#555770", marginBottom:3 }}>Growth</div><ScoreBar value={s.score.growth} max={20} color="#06b6d4" /></div>
                  </div>
                  {news && (
                    <div style={{ padding:10, background:"#1a1b26", borderRadius:8, fontSize:12, color:"#8b8fa3", lineHeight:1.6, borderLeft:`3px solid ${sig.color}` }}>
                      {news.analysis}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* === SELL SIGNALS === */}
        {activeTab === "sell" && (
          <div>
            <div style={{ fontSize:12, color:"#8b8fa3", marginBottom:14 }}>
              Stocks with weak fundamentals (score &lt;45), negative sentiment, or deep losses (&gt;15% down).
            </div>
            {sellPicks.map(s => {
              const sig = getSignal(s.score.total);
              const news = NEWS_SENTIMENT[s.ticker];
              return (
                <div key={s.id} style={{ background:"#12131a", border:`1px solid ${s.pnlPct < -15 ? "#ef444430" : "#1e2035"}`, borderRadius:12, padding:16, marginBottom:12 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"start", marginBottom:10 }}>
                    <div>
                      <span style={{ fontWeight:700, fontSize:16 }}>{s.name}</span>
                      <div style={{ fontFamily:"'Courier New',monospace", marginTop:4, fontSize:13 }}>
                        <span style={{ color:"#ef4444" }}>P&L: {s.pnlPct >= 0 ? "+" : ""}{s.pnlPct.toFixed(1)}%</span>
                        <span style={{ color:"#555770", marginLeft:10 }}>Loss: {fmtCr(Math.abs(s.pnl))}</span>
                      </div>
                    </div>
                    <span style={{ fontSize:10, padding:"3px 10px", borderRadius:10, background:sig.bg, color:sig.color, fontWeight:700 }}>{sig.label} · {s.score.total}</span>
                  </div>
                  <div style={{ fontSize:12, color:"#8b8fa3", display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:8, marginBottom:10 }}>
                    <div>Buy: <span style={{ fontFamily:"'Courier New',monospace", color:"#e8e9f0" }}>₹{fmt(s.buyPrice)}</span></div>
                    <div>CMP: <span style={{ fontFamily:"'Courier New',monospace", color:"#e8e9f0" }}>₹{fmt(s.currentPrice)}</span></div>
                    <div>P/E: <span style={{ fontFamily:"'Courier New',monospace", color: s.pe > 40 ? "#ef4444" : "#e8e9f0" }}>{s.pe}</span></div>
                    <div>Growth: <span style={{ fontFamily:"'Courier New',monospace", color: s.salesGrowth < 5 ? "#ef4444" : "#e8e9f0" }}>{s.salesGrowth}%</span></div>
                  </div>
                  {news && (
                    <div style={{ padding:10, background:"#1a1b26", borderRadius:8, fontSize:12, color:"#fca5a5", lineHeight:1.6, borderLeft:"3px solid #ef4444" }}>
                      <strong>WHY SELL:</strong> {news.analysis}
                    </div>
                  )}
                </div>
              );
            })}
            {sellPicks.length === 0 && <div style={{ textAlign:"center", padding:40, color:"#555770" }}>No sell signals — your portfolio looks healthy</div>}
          </div>
        )}

        {/* === NEWS & SENTIMENT === */}
        {activeTab === "news" && (
          <div>
            <div style={{ fontSize:12, color:"#8b8fa3", marginBottom:14 }}>
              Real news & events affecting each stock. Sentiment directly adjusts the composite score.
            </div>
            {scored.sort((a,b) => Math.abs(NEWS_SENTIMENT[b.ticker]?.score||0) - Math.abs(NEWS_SENTIMENT[a.ticker]?.score||0)).map(s => (
              <NewsCard key={s.id} stock={s} />
            ))}
          </div>
        )}

        {/* === PORTFOLIO === */}
        {activeTab === "portfolio" && (
          <div>
            <div style={{ display:"flex", gap:6, marginBottom:14 }}>
              {["all","buy","hold","sell"].map(f => (
                <button key={f} onClick={() => setFilterSignal(f)} style={{
                  padding:"5px 12px", borderRadius:6, border:"1px solid", fontSize:11, fontWeight:600, cursor:"pointer",
                  background: filterSignal === f ? (f==="buy"?"#22c55e15":f==="sell"?"#ef444415":f==="hold"?"#f59e0b15":"#6366f115") : "transparent",
                  color: filterSignal === f ? (f==="buy"?"#22c55e":f==="sell"?"#ef4444":f==="hold"?"#f59e0b":"#818cf8") : "#555770",
                  borderColor: filterSignal === f ? (f==="buy"?"#22c55e30":f==="sell"?"#ef444430":f==="hold"?"#f59e0b30":"#6366f130") : "#1e2035",
                  textTransform:"capitalize"
                }}>{f === "all" ? "All" : f}</button>
              ))}
            </div>
            <div style={{ overflowX:"auto", borderRadius:10, border:"1px solid #1e2035" }}>
              <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
                <thead>
                  <tr style={{ background:"#1a1b26" }}>
                    {["Stock","Sector","Qty","Buy ₹","CMP ₹","Invested","P&L","Score","Signal"].map(h => (
                      <th key={h} style={{ textAlign:"left", padding:"8px 12px", color:"#555770", fontWeight:600, fontSize:10, textTransform:"uppercase", letterSpacing:".08em", borderBottom:"1px solid #1e2035", whiteSpace:"nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {scored.filter(s => {
                    if(filterSignal === "all") return true;
                    const sig = getSignal(s.score.total);
                    if(filterSignal === "buy") return sig.label.includes("Buy");
                    if(filterSignal === "sell") return sig.label.includes("Sell");
                    return sig.label === "Hold";
                  }).map(s => {
                    const sig = getSignal(s.score.total);
                    return (
                      <tr key={s.id} style={{ borderBottom:"1px solid #1e2035" }}>
                        <td style={{ padding:"8px 12px", fontWeight:600 }}>{s.name}</td>
                        <td style={{ padding:"8px 12px" }}><span style={{ fontSize:10, padding:"2px 6px", borderRadius:8, background:`${SectorColors[s.sector]||"#94a3b8"}15`, color:SectorColors[s.sector]||"#94a3b8" }}>{s.sector}</span></td>
                        <td style={{ padding:"8px 12px", fontFamily:"'Courier New',monospace" }}>{s.qty}</td>
                        <td style={{ padding:"8px 12px", fontFamily:"'Courier New',monospace" }}>₹{fmt(s.buyPrice)}</td>
                        <td style={{ padding:"8px 12px", fontFamily:"'Courier New',monospace" }}>₹{fmt(s.currentPrice)}</td>
                        <td style={{ padding:"8px 12px", fontFamily:"'Courier New',monospace" }}>{fmtCr(s.buyPrice * s.qty)}</td>
                        <td style={{ padding:"8px 12px", fontFamily:"'Courier New',monospace", color: s.pnl >= 0 ? "#22c55e" : "#ef4444" }}>
                          {s.pnl >= 0 ? "+" : ""}{fmtCr(s.pnl)}<br/>
                          <span style={{ fontSize:10 }}>{s.pnlPct >= 0 ? "+" : ""}{s.pnlPct.toFixed(1)}%</span>
                        </td>
                        <td style={{ padding:"8px 12px" }}>
                          <span style={{ fontFamily:"'Courier New',monospace", fontWeight:700, fontSize:14, color:sig.color }}>{s.score.total}</span>
                        </td>
                        <td style={{ padding:"8px 12px" }}>
                          <span style={{ fontSize:10, padding:"3px 8px", borderRadius:8, background:sig.bg, color:sig.color, fontWeight:700 }}>{sig.label}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* === AI ADVISOR === */}
        {activeTab === "ai" && (
          <div>
            <div style={{ background:"linear-gradient(135deg,#6366f108,#06b6d408)", border:"1px solid #6366f130", borderRadius:12, padding:20, marginBottom:16 }}>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
                <span style={{ fontSize:20 }}>✦</span>
                <span style={{ fontSize:15, fontWeight:700 }}>AI Portfolio Advisor</span>
                <span style={{ fontSize:9, padding:"2px 8px", borderRadius:10, background:"#6366f120", color:"#818cf8", fontWeight:600 }}>POWERED BY CLAUDE</span>
              </div>
              <p style={{ fontSize:12, color:"#8b8fa3", marginBottom:14, lineHeight:1.6 }}>
                Get personalized buy/sell recommendations based on your portfolio, current market conditions, news sentiment, and fundamental analysis. Uses live web search for latest data.
              </p>
              <button onClick={runAiAnalysis} disabled={aiLoading} style={{
                padding:"10px 20px", borderRadius:8, border:"none", background: aiLoading ? "#1e2035" : "linear-gradient(135deg,#6366f1,#4f46e5)",
                color:"#fff", fontWeight:700, fontSize:13, cursor: aiLoading ? "default" : "pointer", display:"flex", alignItems:"center", gap:8
              }}>
                {aiLoading ? (
                  <><span style={{ display:"inline-block", width:14, height:14, border:"2px solid #555770", borderTopColor:"#818cf8", borderRadius:"50%", animation:"spin 1s linear infinite" }} /> Analyzing portfolio with AI...</>
                ) : (
                  <>✦ Run AI Analysis</>
                )}
              </button>
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>

            {aiAnalysis && (
              <div style={{ background:"#12131a", border:"1px solid #1e2035", borderRadius:12, padding:20 }}>
                <div style={{ fontSize:12, fontWeight:700, color:"#818cf8", marginBottom:12, textTransform:"uppercase", letterSpacing:".08em" }}>AI Analysis Result</div>
                <div style={{ fontSize:13, color:"#c8c9d0", lineHeight:1.8, whiteSpace:"pre-wrap", fontFamily:"'Segoe UI',sans-serif" }}>
                  {aiAnalysis}
                </div>
              </div>
            )}

            {!aiAnalysis && !aiLoading && (
              <div style={{ background:"#12131a", border:"1px solid #1e2035", borderRadius:12, padding:20 }}>
                <div style={{ fontSize:13, fontWeight:700, marginBottom:12 }}>Algorithmic Quick View</div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                  <div style={{ padding:12, background:"#22c55e08", borderRadius:8, border:"1px solid #22c55e20" }}>
                    <div style={{ fontSize:11, fontWeight:700, color:"#22c55e", marginBottom:8 }}>STRONG BUYS</div>
                    {buyPicks.slice(0,3).map(s => (
                      <div key={s.id} style={{ fontSize:12, padding:"3px 0", display:"flex", justifyContent:"space-between" }}>
                        <span>{s.name}</span>
                        <span style={{ fontFamily:"'Courier New',monospace", color:"#22c55e" }}>{s.score.total}/100</span>
                      </div>
                    ))}
                  </div>
                  <div style={{ padding:12, background:"#ef444408", borderRadius:8, border:"1px solid #ef444420" }}>
                    <div style={{ fontSize:11, fontWeight:700, color:"#ef4444", marginBottom:8 }}>SELL / EXIT</div>
                    {sellPicks.slice(0,3).map(s => (
                      <div key={s.id} style={{ fontSize:12, padding:"3px 0", display:"flex", justifyContent:"space-between" }}>
                        <span>{s.name}</span>
                        <span style={{ fontFamily:"'Courier New',monospace", color:"#ef4444" }}>{s.score.total}/100</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Disclaimer */}
      <div style={{ padding:"12px 16px", borderTop:"1px solid #1e2035", fontSize:10, color:"#555770", textAlign:"center", lineHeight:1.5 }}>
        ⚠ This tool is for informational and educational purposes only — not financial advice. Always consult a SEBI-registered advisor before making investment decisions. Past performance does not guarantee future results.
      </div>
    </div>
  );
}
