import { useState } from "react";

const categoryIcons = {
  product: "📦",
  hotel: "🏨",
  flight: "✈️",
  unknown: "🔍"
};

const statusConfig = {
  fair: { label: "Fair Price", color: "#22c55e", bg: "#052e16" },
  deal: { label: "Great Deal", color: "#86efac", bg: "#052e16" },
  inflated: { label: "Inflated", color: "#f59e0b", bg: "#451a03" },
  highly_inflated: { label: "Highly Inflated", color: "#ef4444", bg: "#450a0a" }
};

function GaugeChart({ score }) {
  const angle = (score / 100) * 180 - 90;
  const cx = 90, cy = 90;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const r = 70;

  const arcPath = (startDeg, endDeg, radius) => {
    const start = { x: cx + radius * Math.cos(toRad(startDeg - 90)), y: cy + radius * Math.sin(toRad(startDeg - 90)) };
    const end = { x: cx + radius * Math.cos(toRad(endDeg - 90)), y: cy + radius * Math.sin(toRad(endDeg - 90)) };
    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 0 1 ${end.x} ${end.y}`;
  };

  const needleX = cx + 55 * Math.cos(toRad(angle));
  const needleY = cy + 55 * Math.sin(toRad(angle));
  const color = score >= 75 ? "#22c55e" : score >= 50 ? "#f59e0b" : "#ef4444";

  return (
    <svg viewBox="0 0 180 100" style={{ width: "100%", maxWidth: 180 }}>
      <path d={arcPath(0, 60, r)} fill="none" stroke="#ef4444" strokeWidth="10" strokeLinecap="round" />
      <path d={arcPath(60, 120, r)} fill="none" stroke="#f59e0b" strokeWidth="10" strokeLinecap="round" />
      <path d={arcPath(120, 180, r)} fill="none" stroke="#22c55e" strokeWidth="10" strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={needleX} y2={needleY} stroke={color} strokeWidth="3" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="5" fill={color} />
      <text x={cx} y={cy + 20} textAnchor="middle" fill="#e2e8f0" fontSize="16" fontWeight="bold">{score}%</text>
      <text x={cx} y={cy + 33} textAnchor="middle" fill="#94a3b8" fontSize="7">CONFIDENCE</text>
    </svg>
  );
}

function PriceBar({ min, max, current }) {
  const parseNum = (s) => parseFloat(String(s).replace(/[^0-9.]/g, "")) || 0;
  const minVal = parseNum(min);
  const maxVal = parseNum(max);
  const curVal = parseNum(current);
  const pos = Math.min(Math.max(((curVal - minVal * 0.8) / (maxVal * 1.2 - minVal * 0.8)) * 100, 0), 100);

  return (
    <div style={{ margin: "16px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#94a3b8", marginBottom: 6 }}>
        <span>Fair Min: {min}</span>
        <span>Fair Max: {max}</span>
      </div>
      <div style={{ position: "relative", height: 12, borderRadius: 6, background: "linear-gradient(to right, #22c55e, #f59e0b, #ef4444)" }}>
        <div style={{
          position: "absolute", top: -4, left: `${pos}%`, transform: "translateX(-50%)",
          width: 20, height: 20, borderRadius: "50%", background: "#fff",
          border: "3px solid #1e293b", boxShadow: "0 0 8px rgba(255,255,255,0.5)",
          transition: "left 0.5s"
        }} />
      </div>
      <div style={{ textAlign: "center", marginTop: 10, fontSize: 13, color: "#94a3b8" }}>
        Current: <span style={{ color: "#e2e8f0", fontWeight: 700 }}>{current}</span>
      </div>
    </div>
  );
}

function SignalTag({ text, type }) {
  const colors = { warning: "#f59e0b", info: "#60a5fa", danger: "#ef4444", success: "#22c55e" };
  return (
    <span style={{
      display: "inline-block", padding: "3px 10px", borderRadius: 20,
      fontSize: 11, fontWeight: 600, margin: "3px 4px 3px 0",
      background: `${colors[type] || colors.info}22`,
      color: colors[type] || colors.info,
      border: `1px solid ${colors[type] || colors.info}44`
    }}>{text}</span>
  );
}

export default function App() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const examples = [
    { label: "Amazon Product", text: "Apple AirPods Pro (2nd Gen) - $299 on Amazon. Listed retail price. Currently showing 'Only 3 left in stock'. Originally $249." },
    { label: "Hotel Booking", text: "Marriott Times Square NYC - $450/night for Dec 24-25. Standard king room. Usual rate around $220/night. Christmas weekend." },
    { label: "Flight Fare", text: "Mumbai to Delhi, IndiGo 6E-204, Economy class, ₹8,500 for travel on Jan 26 (Republic Day). Booking done 2 days before departure." }
  ];

  const analyze = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      // Calls local Express backend — no API key needed in frontend
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Server error");
      setResult(data);
    } catch (e) {
      setError(e.message || "Analysis failed. Make sure the backend server is running on port 3001.");
    }
    setLoading(false);
  };

  const status = result ? (statusConfig[result.priceStatus] || statusConfig.fair) : null;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#020617",
      fontFamily: "'DM Mono', 'Fira Code', monospace",
      color: "#e2e8f0",
      padding: "0 0 60px"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@400;700;800&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #0f172a; } ::-webkit-scrollbar-thumb { background: #334155; border-radius: 3px; }
        textarea:focus { outline: none !important; }
        .analyze-btn { transition: all 0.2s; }
        .analyze-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 0 30px rgba(99,102,241,0.4) !important; }
        .analyze-btn:active:not(:disabled) { transform: translateY(0); }
        .example-btn { transition: all 0.15s; cursor: pointer; }
        .example-btn:hover { background: #1e293b !important; border-color: #6366f1 !important; color: #a5b4fc !important; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .result-card { animation: fadeIn 0.4s ease forwards; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .spinner { animation: spin 0.8s linear infinite; }
      `}</style>

      {/* Header */}
      <div style={{ background: "linear-gradient(180deg, #0f172a 0%, #020617 100%)", borderBottom: "1px solid #1e293b", padding: "24px 20px 20px" }}>
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>⚡</div>
            <div>
              <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 800, margin: 0, letterSpacing: -0.5 }}>
                Price<span style={{ color: "#6366f1" }}>Truth</span>
              </h1>
              <p style={{ fontSize: 10, color: "#64748b", margin: 0, letterSpacing: 1, textTransform: "uppercase" }}>AI-Powered Price Intelligence</p>
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "28px 20px 0" }}>
        {/* Input Section */}
        <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 16, padding: 20, marginBottom: 16 }}>
          <div style={{ fontSize: 11, color: "#6366f1", letterSpacing: 2, textTransform: "uppercase", marginBottom: 10, fontWeight: 500 }}>
            // Paste listing details
          </div>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.ctrlKey && e.key === "Enter") analyze(); }}
            placeholder={`Paste product listing, hotel booking, or flight fare details here...\n\nE.g. "iPhone 15 Pro - $1,199 on Amazon. Original price $999. Only 2 left in stock. Holiday season pricing."\n\nTip: Press Ctrl+Enter to analyze`}
            style={{
              width: "100%", minHeight: 130, background: "#020617", border: "1px solid #1e293b",
              borderRadius: 10, padding: 14, color: "#e2e8f0", fontSize: 13, lineHeight: 1.6,
              resize: "vertical", fontFamily: "inherit"
            }}
          />

          {/* Examples */}
          <div style={{ marginTop: 10, marginBottom: 14 }}>
            <span style={{ fontSize: 10, color: "#475569", marginRight: 8, textTransform: "uppercase", letterSpacing: 1 }}>Try:</span>
            {examples.map(ex => (
              <button key={ex.label} className="example-btn" onClick={() => setInput(ex.text)}
                style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 20, padding: "4px 12px", fontSize: 11, color: "#64748b", marginRight: 6, fontFamily: "inherit" }}>
                {ex.label}
              </button>
            ))}
          </div>

          <button className="analyze-btn" onClick={analyze} disabled={loading || !input.trim()}
            style={{
              width: "100%", padding: "14px", borderRadius: 10, border: "none", cursor: loading || !input.trim() ? "not-allowed" : "pointer",
              background: loading || !input.trim() ? "#1e293b" : "linear-gradient(135deg, #6366f1, #8b5cf6)",
              color: loading || !input.trim() ? "#475569" : "#fff", fontSize: 14, fontWeight: 600,
              fontFamily: "'Syne', sans-serif", letterSpacing: 0.5, boxShadow: "0 0 20px rgba(99,102,241,0.2)"
            }}>
            {loading ? (
              <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
                <svg className="spinner" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
                Analyzing Pricing Intelligence...
              </span>
            ) : "⚡ Analyze Price  (Ctrl+Enter)"}
          </button>
        </div>

        {error && (
          <div style={{ background: "#450a0a", border: "1px solid #ef444444", borderRadius: 10, padding: 14, color: "#fca5a5", fontSize: 13, marginBottom: 16, lineHeight: 1.6 }}>
            ⚠ {error}
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="result-card">
            {/* Status Banner */}
            <div style={{
              background: status.bg, border: `1px solid ${status.color}44`,
              borderRadius: 14, padding: "16px 20px", marginBottom: 14,
              display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 28 }}>{categoryIcons[result.category] || "🔍"}</span>
                <div>
                  <div style={{ fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: 1 }}>{result.category}</div>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16 }}>{result.itemName}</div>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 10, color: "#64748b", textTransform: "uppercase", letterSpacing: 1 }}>Verdict</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: status.color, fontFamily: "'Syne', sans-serif" }}>{status.label}</div>
                {result.inflationPercent !== 0 && (
                  <div style={{ fontSize: 12, color: status.color }}>
                    {result.inflationPercent > 0 ? `+${result.inflationPercent}% above fair` : `${Math.abs(result.inflationPercent)}% below fair`}
                  </div>
                )}
              </div>
            </div>

            {/* Price Bar + Confidence */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 14, marginBottom: 14, alignItems: "start" }}>
              <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 14, padding: 18 }}>
                <div style={{ fontSize: 10, color: "#6366f1", textTransform: "uppercase", letterSpacing: 2, marginBottom: 4 }}>Price Range Analysis</div>
                <PriceBar min={result.fairPriceMin} max={result.fairPriceMax} current={result.currentPrice} />
              </div>
              <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 14, padding: 16, textAlign: "center", minWidth: 130 }}>
                <div style={{ fontSize: 10, color: "#6366f1", textTransform: "uppercase", letterSpacing: 2, marginBottom: 8 }}>Confidence</div>
                <GaugeChart score={result.confidenceScore} />
              </div>
            </div>

            {/* Surge + Buy Signal */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
              <div style={{
                background: result.surgeDetected ? "#451a03" : "#052e16",
                border: `1px solid ${result.surgeDetected ? "#f59e0b44" : "#22c55e44"}`,
                borderRadius: 14, padding: 16
              }}>
                <div style={{ fontSize: 10, color: "#64748b", textTransform: "uppercase", letterSpacing: 2, marginBottom: 6 }}>Surge Detection</div>
                <div style={{ fontSize: 24, marginBottom: 4 }}>{result.surgeDetected ? "🔴" : "🟢"}</div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 14, color: result.surgeDetected ? "#f59e0b" : "#22c55e" }}>
                  {result.surgeDetected ? "Surge Detected" : "No Surge"}
                </div>
                <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>{result.surgeReason}</div>
              </div>

              <div style={{
                background: result.buyNow ? "#052e16" : "#1e1b4b",
                border: `1px solid ${result.buyNow ? "#22c55e44" : "#6366f144"}`,
                borderRadius: 14, padding: 16
              }}>
                <div style={{ fontSize: 10, color: "#64748b", textTransform: "uppercase", letterSpacing: 2, marginBottom: 6 }}>Action Signal</div>
                <div style={{ fontSize: 24, marginBottom: 4 }}>{result.buyNow ? "✅" : "⏳"}</div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 14, color: result.buyNow ? "#22c55e" : "#a5b4fc" }}>
                  {result.buyNow ? "Buy Now" : "Wait"}
                </div>
                <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>{result.buyNowReason}</div>
              </div>
            </div>

            {/* Details Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
              <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 14, padding: 16 }}>
                <div style={{ fontSize: 10, color: "#6366f1", textTransform: "uppercase", letterSpacing: 2, marginBottom: 8 }}>📊 Historical Behavior</div>
                <div style={{ fontSize: 12, color: "#cbd5e1", lineHeight: 1.7 }}>{result.historicalBehavior}</div>
              </div>
              <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 14, padding: 16 }}>
                <div style={{ fontSize: 10, color: "#6366f1", textTransform: "uppercase", letterSpacing: 2, marginBottom: 8 }}>🕐 Best Time to Buy</div>
                <div style={{ fontSize: 12, color: "#cbd5e1", lineHeight: 1.7 }}>{result.bestTimeToBuy}</div>
              </div>
            </div>

            {/* Pricing Signals */}
            {result.pricingSignals?.length > 0 && (
              <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 14, padding: 16, marginBottom: 14 }}>
                <div style={{ fontSize: 10, color: "#6366f1", textTransform: "uppercase", letterSpacing: 2, marginBottom: 10 }}>⚡ Pricing Signals Detected</div>
                <div>
                  {result.pricingSignals.map((s, i) => (
                    <SignalTag key={i} text={s} type={i % 3 === 0 ? "warning" : i % 3 === 1 ? "info" : "danger"} />
                  ))}
                </div>
              </div>
            )}

            {/* Confidence Factors */}
            {result.confidenceFactors?.length > 0 && (
              <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 14, padding: 16, marginBottom: 14 }}>
                <div style={{ fontSize: 10, color: "#6366f1", textTransform: "uppercase", letterSpacing: 2, marginBottom: 10 }}>🔬 Confidence Factors</div>
                <div>
                  {result.confidenceFactors.map((f, i) => (
                    <SignalTag key={i} text={f} type="info" />
                  ))}
                </div>
              </div>
            )}

            {/* Summary */}
            <div style={{ background: "linear-gradient(135deg, #1e1b4b, #0f172a)", border: "1px solid #6366f144", borderRadius: 14, padding: 18 }}>
              <div style={{ fontSize: 10, color: "#a5b4fc", textTransform: "uppercase", letterSpacing: 2, marginBottom: 8 }}>💡 AI Price Summary</div>
              <div style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.8 }}>{result.summary}</div>
            </div>

            {/* Reset */}
            <button onClick={() => { setResult(null); setInput(""); }}
              style={{ width: "100%", marginTop: 14, padding: 12, background: "transparent", border: "1px solid #1e293b", borderRadius: 10, color: "#64748b", cursor: "pointer", fontSize: 12, fontFamily: "inherit", letterSpacing: 1 }}>
              ↺ Analyze Another Price
            </button>
          </div>
        )}

        {!result && !loading && (
          <div style={{ textAlign: "center", padding: "40px 20px", color: "#334155" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>⚡</div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 16, color: "#475569", marginBottom: 6 }}>Paste any listing to detect price manipulation</div>
            <div style={{ fontSize: 12 }}>Products · Hotels · Flights · Subscriptions</div>
          </div>
        )}
      </div>
    </div>
  );
}
