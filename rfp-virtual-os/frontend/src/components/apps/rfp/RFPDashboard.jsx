/**
 * RFPDashboard  —  Live API version
 * ──────────────────────────────────
 * Data sources:
 *   GET  /rfps         → rfp list, KPIs (via useRFPs hook)
 *   POST /run-pipeline → header button (via useRFPs hook)
 *
 * Rules / HIL / Activity remain static — no backend endpoint yet.
 */

import React, { useState, useMemo } from "react";
import { useRFPs } from "../../../hooks/useRFPs";
import "./rfp-tokens.css";
import "./RFPDashboard.css";

// ── Static config ─────────────────────────────────────────────────────────────

const PIPELINE_STAGES = [
  { id: "ingest",   label: "Ingestion", color: "blue"   },
  { id: "parse",    label: "Parsing",   color: "violet" },
  { id: "analyze",  label: "Analysis",  color: "teal"   },
  { id: "score",    label: "Scoring",   color: "amber"  },
  { id: "decision", label: "Decision",  color: "green"  },
];

const RULES = [
  { name: "Budget Threshold",     condition: "Value > $500K",      action: "Escalate to Director", status: "active"   },
  { name: "Compliance Check",     condition: "FedRAMP required",   action: "Flag for Legal",        status: "active"   },
  { name: "Incumbent Check",      condition: "Incumbent present",  action: "Reduce bid score –15",  status: "active"   },
  { name: "Timeline Feasibility", condition: "Delivery < 90 days", action: "Risk Flag: MEDIUM",     status: "warning"  },
  { name: "Teaming Required",     condition: "SDVOSB set-aside",   action: "Assign BD Partner",     status: "inactive" },
];

const HIL_ITEMS = [
  { id: "HIL-041", rfp: "RFP-2401", question: "Confirm FedRAMP High authorization scope?",  priority: "high",   assignee: "K. Patel" },
  { id: "HIL-039", rfp: "RFP-2398", question: "Validate AI/ML sub-contractor eligibility",  priority: "medium", assignee: "L. Chen"  },
  { id: "HIL-037", rfp: "RFP-2391", question: "Review cybersecurity certification gap",      priority: "high",   assignee: "R. Moore" },
  { id: "HIL-035", rfp: "RFP-2387", question: "Clarify hardware delivery SLA terms",         priority: "low",    assignee: "S. Kim"   },
];

// ── Map raw API record → display card ────────────────────────────────────────

function toCard(r) {
  const j = r.output_json || {};
  const score = typeof j.score === "number" ? j.score : 0;
  let host = r.source_url;
  try { host = new URL(r.source_url).hostname.replace("www.", ""); } catch {}
  return {
    id:      r.rfp_id,
    client:  j.client  || host,
    value:   j.value   || "—",
    score,
    stage:   (j.result || "processed").replace(/^\w/, c => c.toUpperCase()),
    status:  score >= 85 ? "green" : score >= 70 ? "teal" : score >= 55 ? "amber" : "violet",
    tags:    j.tags    || [],
    summary: j.summary || "",
    raw:     r,
  };
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function RFPDashboard() {
  const { rfps, loading, error, kpis, triggerPipeline, pipeline, refresh } = useRFPs();

  const [activeStage, setActiveStage] = useState("analyze");
  const [selectedId,  setSelectedId]  = useState(null);
  const [seedUrl,     setSeedUrl]     = useState("");

  const cards       = useMemo(() => rfps.map(toCard), [rfps]);
  const selectedCard = cards.find(c => c.id === selectedId) ?? cards[0] ?? null;

  const KPI_CARDS = [
    { label: "Total RFPs",      value: loading ? "…" : String(kpis.total),    delta: "live",  up: true,  grad: "violet", icon: "📋" },
    { label: "Pipeline Active", value: loading ? "…" : String(kpis.active),   delta: "live",  up: true,  grad: "blue",   icon: "⚙️" },
    { label: "Avg Score",       value: loading ? "…" : String(kpis.avgScore), delta: "live",  up: true,  grad: "teal",   icon: "📊" },
    { label: "HIL Pending",     value: "8",   delta: "–2",  up: false, grad: "amber",  icon: "👁️" },
    { label: "Win Rate",        value: "68%", delta: "+5%", up: true,  grad: "green",  icon: "🏆" },
  ];

  const activityFeed = [
    pipeline.result ? {
      time: "just now",
      icon: pipeline.result.status === "success" ? "✅" : "❌",
      text: pipeline.result.message,
    } : null,
    { time: "session", icon: "📋", text: `${rfps.length} RFP records loaded from GET /rfps` },
    { time: "live",    icon: "⚙️", text: "Backend API connected · polling active" },
  ].filter(Boolean);

  const handleRunPipeline = () => {
    const urls = seedUrl.split("\n").map(u => u.trim()).filter(Boolean);
    triggerPipeline(urls);
  };

  return (
    <div className="rfpd">

      {/* ── Header ────────────────────────────────────────────────── */}
      <header className="rfpd__header">
        <div className="rfpd__header-left">
          <div className="rfpd__logo">
            <span className="rfpd__logo-icon">◈</span>
            <div>
              <div className="rfpd__logo-title">RFP Intelligence OS</div>
              <div className="rfpd__logo-sub">Decision Pipeline · v2.4.1</div>
            </div>
          </div>
        </div>
        <div className="rfpd__header-center">
          <div className="rfpd__search">
            <span>🔍</span>
            <input placeholder="Search RFPs, clients, opportunities…" />
          </div>
        </div>
        <div className="rfpd__header-right">
          <input
            className="rfpd__pipeline-url-input"
            placeholder="Seed URL (optional)…"
            value={seedUrl}
            onChange={e => setSeedUrl(e.target.value)}
            title="Paste URL(s) to seed before running"
          />
          <button
            className={`rfpd__header-btn rfpd__header-btn--primary ${pipeline.running ? "rfpd__header-btn--loading" : ""}`}
            onClick={handleRunPipeline}
            disabled={pipeline.running}
          >
            {pipeline.running ? "⟳ Running…" : "▶ Run Pipeline"}
          </button>
          <button className="rfpd__header-btn rfpd__header-btn--ghost" onClick={refresh} title="Refresh">↺</button>
          <div className="rfpd__avatar">KP</div>
        </div>
      </header>

      {/* ── Pipeline Stage Navbar ───────────────────────────────── */}
      <nav className="rfpd__pipeline-nav">
        <span className="rfpd__pipeline-label">PIPELINE</span>
        {PIPELINE_STAGES.map((stage, i) => (
          <React.Fragment key={stage.id}>
            <button
              className={`rfpd__stage-btn rfpd__stage-btn--${stage.color} ${activeStage === stage.id ? "rfpd__stage-btn--active" : ""}`}
              onClick={() => setActiveStage(stage.id)}
            >
              <span className="rfpd__stage-num">{i + 1}</span>
              <span className="rfpd__stage-name">{stage.label}</span>
              <span className={`rfpd__stage-badge rfp-badge rfp-badge--${stage.color}`}>
                {Math.max(0, rfps.length - i * 2)}
              </span>
            </button>
            {i < PIPELINE_STAGES.length - 1 && <span className="rfpd__stage-arrow">›</span>}
          </React.Fragment>
        ))}
        <div className="rfpd__pipeline-progress">
          <div className="rfpd__pipeline-bar" />
        </div>
      </nav>

      {/* ── Status banners ─────────────────────────────────────── */}
      {pipeline.running && (
        <div className="rfpd__pipeline-banner rfpd__pipeline-banner--running">
          ⟳ Step {pipeline.step + 1}/4 · {pipeline.stages[pipeline.step] ?? "…"}
        </div>
      )}
      {pipeline.result && !pipeline.running && (
        <div className={`rfpd__pipeline-banner rfpd__pipeline-banner--${pipeline.result.status}`}>
          {pipeline.result.status === "success" ? "✅" : "❌"} {pipeline.result.message}
        </div>
      )}
      {error && !loading && (
        <div className="rfpd__pipeline-banner rfpd__pipeline-banner--error">
          ⚠️ {error} — showing cached data
        </div>
      )}

      {/* ── Body ────────────────────────────────────────────────── */}
      <div className="rfpd__body">

        {/* LEFT */}
        <div className="rfpd__col rfpd__col--left">
          <div className="rfpd__kpi-grid">
            {KPI_CARDS.map(k => (
              <div key={k.label} className={`rfpd__kpi rfpd__kpi--${k.grad}`}>
                <div className="rfpd__kpi-icon">{k.icon}</div>
                <div className="rfpd__kpi-value">{k.value}</div>
                <div className="rfpd__kpi-label">{k.label}</div>
                <div className={`rfpd__kpi-delta ${k.up ? "up" : "down"}`}>{k.up ? "▲" : "▼"} {k.delta}</div>
              </div>
            ))}
          </div>

          <div className="rfpd__section-header">
            <span className="rfp-section-title">Active RFPs</span>
            <span className="rfp-badge rfp-badge--violet">{cards.length} Records</span>
          </div>

          {loading && <div className="rfpd__loading"><span className="rfpd__loading-spinner">⟳</span> Loading from API…</div>}
          {!loading && cards.length === 0 && (
            <div className="rfpd__empty">No records yet.<br /><span>Run the pipeline to generate results.</span></div>
          )}

          <div className="rfpd__rfp-list">
            {cards.map(rfp => (
              <div
                key={rfp.id}
                className={`rfpd__rfp-card rfp-card ${selectedCard?.id === rfp.id ? "rfpd__rfp-card--selected" : ""}`}
                onClick={() => setSelectedId(rfp.id)}
              >
                <div className="rfpd__rfp-top">
                  <span className="rfpd__rfp-id">{rfp.id}</span>
                  <span className={`rfp-badge rfp-badge--${rfp.status}`}>{rfp.stage}</span>
                </div>
                <div className="rfpd__rfp-client">{rfp.client}</div>
                <div className="rfpd__rfp-bottom">
                  <span className="rfpd__rfp-value">{rfp.value}</span>
                  <div className="rfpd__rfp-score-wrap">
                    <div className="rfpd__rfp-score-bar">
                      <div className="rfpd__rfp-score-fill" style={{ width: `${rfp.score}%` }} />
                    </div>
                    <span className="rfpd__rfp-score-num">{rfp.score}</span>
                  </div>
                </div>
                {rfp.tags.length > 0 && (
                  <div className="rfpd__rfp-tags">{rfp.tags.map(t => <span key={t} className="rfpd__rfp-tag">{t}</span>)}</div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* CENTER */}
        <div className="rfpd__col rfpd__col--center">
          <div className="rfpd__analysis rfp-card">
            {!selectedCard ? (
              <div className="rfpd__analysis-empty">Select an RFP from the list to view analysis</div>
            ) : (
              <>
                <div className="rfpd__analysis-header">
                  <div>
                    <div className="rfpd__analysis-title">{selectedCard.client}</div>
                    <div className="rfpd__analysis-sub">{selectedCard.id} · {selectedCard.value} · {selectedCard.stage}</div>
                    {selectedCard.summary && <div className="rfpd__analysis-summary">{selectedCard.summary}</div>}
                  </div>
                  <div className="rfpd__score-ring">
                    <svg viewBox="0 0 60 60" width="60" height="60">
                      <circle cx="30" cy="30" r="24" fill="none" stroke="#e2e8f0" strokeWidth="5"/>
                      <circle cx="30" cy="30" r="24" fill="none" stroke="url(#sg)" strokeWidth="5"
                        strokeDasharray={`${(selectedCard.score / 100) * 150.8} 150.8`}
                        strokeLinecap="round" transform="rotate(-90 30 30)"
                      />
                      <defs><linearGradient id="sg" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#6c3bff"/><stop offset="100%" stopColor="#14b8a6"/>
                      </linearGradient></defs>
                    </svg>
                    <span className="rfpd__score-label">{selectedCard.score}</span>
                  </div>
                </div>

                <div className="rfpd__dimensions">
                  {[
                    { name: "Technical Fit",    val: Math.min(100, selectedCard.score + 5),  color: "violet" },
                    { name: "Past Performance", val: Math.max(0,   selectedCard.score - 8),  color: "blue"   },
                    { name: "Price Competit.",  val: Math.max(0,   selectedCard.score - 20), color: "teal"   },
                    { name: "Compliance",       val: Math.min(100, selectedCard.score + 12), color: "green"  },
                    { name: "Risk Profile",     val: Math.max(0,   selectedCard.score - 12), color: "amber"  },
                  ].map(d => (
                    <div key={d.name} className="rfpd__dim-row">
                      <span className="rfpd__dim-name">{d.name}</span>
                      <div className="rfpd__dim-bar">
                        <div className={`rfpd__dim-fill rfpd__dim-fill--${d.color}`} style={{ width: `${d.val}%` }} />
                      </div>
                      <span className="rfpd__dim-val">{d.val}</span>
                    </div>
                  ))}
                </div>

                <div className="rfpd__analysis-actions">
                  <button className="rfpd__btn rfpd__btn--primary">📤 Submit Bid</button>
                  <button className="rfpd__btn rfpd__btn--ghost">📁 View Full RFP</button>
                  <button className="rfpd__btn rfpd__btn--ghost">🗂 Add to Capture</button>
                </div>
              </>
            )}
          </div>

          <div className="rfpd__rules rfp-card">
            <div className="rfpd__rules-header">
              <span className="rfp-section-title">Rule Engine</span>
              <button className="rfpd__btn rfpd__btn--xs rfpd__btn--ghost">+ Add Rule</button>
            </div>
            <div className="rfpd__rules-list">
              {RULES.map(r => (
                <div key={r.name} className={`rfpd__rule rfpd__rule--${r.status}`}>
                  <div className={`rfpd__rule-dot rfpd__rule-dot--${r.status}`} />
                  <div className="rfpd__rule-body">
                    <div className="rfpd__rule-name">{r.name}</div>
                    <div className="rfpd__rule-logic">
                      <span className="rfpd__rule-cond">IF {r.condition}</span>
                      <span className="rfpd__rule-arrow">→</span>
                      <span className="rfpd__rule-action">{r.action}</span>
                    </div>
                  </div>
                  <span className={`rfp-badge rfp-badge--${r.status === "active" ? "green" : r.status === "warning" ? "amber" : "blue"}`}>
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="rfpd__col rfpd__col--right">
          <div className="rfpd__hil rfp-card">
            <div className="rfpd__hil-header">
              <span className="rfp-section-title">Human-in-the-Loop</span>
              <span className="rfp-badge rfp-badge--rose">{HIL_ITEMS.length} Pending</span>
            </div>
            <div className="rfpd__hil-list">
              {HIL_ITEMS.map(item => (
                <div key={item.id} className="rfpd__hil-item">
                  <div className="rfpd__hil-top">
                    <span className="rfpd__hil-id">{item.id}</span>
                    <span className={`rfp-badge rfp-badge--${item.priority === "high" ? "rose" : item.priority === "medium" ? "amber" : "blue"}`}>
                      {item.priority}
                    </span>
                  </div>
                  <div className="rfpd__hil-q">{item.question}</div>
                  <div className="rfpd__hil-meta">
                    <span className="rfpd__hil-rfp">{item.rfp}</span>
                    <span className="rfpd__hil-assign">👤 {item.assignee}</span>
                  </div>
                  <div className="rfpd__hil-actions">
                    <button className="rfpd__btn rfpd__btn--xs rfpd__btn--primary">Approve</button>
                    <button className="rfpd__btn rfpd__btn--xs rfpd__btn--ghost">Escalate</button>
                    <button className="rfpd__btn rfpd__btn--xs rfpd__btn--ghost">Defer</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rfpd__activity rfp-card">
            <div className="rfpd__activity-header">
              <span className="rfp-section-title">Activity Feed</span>
              <span className="rfpd__activity-live">● LIVE</span>
            </div>
            <div className="rfpd__activity-list">
              {activityFeed.map((a, i) => (
                <div key={i} className="rfpd__activity-item">
                  <span className="rfpd__activity-icon">{a.icon}</span>
                  <div className="rfpd__activity-body">
                    <div className="rfpd__activity-text">{a.text}</div>
                    <div className="rfpd__activity-time">{a.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
