import React, { useState } from "react";
import "./SourceManager.css";

const MOCK_SOURCES = [
  { id: 1, url: "https://sam.gov/rfp/dod-it-2024-001", label: "DoD IT Infra", active: true },
  { id: 2, url: "https://sam.gov/rfp/hhs-ai-2024-012", label: "HHS AI Platform", active: true },
  { id: 3, url: "https://grants.gov/rfp/usda-agri-2024", label: "USDA AgriTech", active: false },
];

export default function SourceManager() {
  const [sources, setSources] = useState(MOCK_SOURCES);
  const [newUrl, setNewUrl]   = useState("");
  const [newLabel, setNewLabel] = useState("");

  const addSource = () => {
    if (!newUrl.trim()) return;
    setSources(prev => [...prev, { id: Date.now(), url: newUrl.trim(), label: newLabel || newUrl, active: true }]);
    setNewUrl(""); setNewLabel("");
  };

  const toggle = id => setSources(prev => prev.map(s => s.id === id ? { ...s, active: !s.active } : s));
  const remove = id => setSources(prev => prev.filter(s => s.id !== id));

  return (
    <div className="source-mgr">
      <div className="source-mgr__header">
        <span>🔗</span>
        <div>
          <div className="source-mgr__title">Source Manager</div>
          <div className="source-mgr__sub">Manage RFP ingestion URLs</div>
        </div>
      </div>

      <div className="source-mgr__body">
        {/* Add form */}
        <div className="source-mgr__add-form">
          <div className="source-mgr__form-title">Add New Source</div>
          <input className="source-mgr__input" placeholder="Source URL" value={newUrl} onChange={e => setNewUrl(e.target.value)} />
          <input className="source-mgr__input" placeholder="Label (optional)" value={newLabel} onChange={e => setNewLabel(e.target.value)} />
          <button className="source-mgr__add-btn" onClick={addSource}>+ Add Source</button>
        </div>

        {/* List */}
        <div className="source-mgr__list-label">Registered Sources ({sources.length})</div>
        <div className="source-mgr__list">
          {sources.map(s => (
            <div key={s.id} className={`source-mgr__item ${!s.active ? "source-mgr__item--inactive" : ""}`}>
              <div className={`source-mgr__dot ${s.active ? "active" : ""}`} />
              <div className="source-mgr__item-body">
                <div className="source-mgr__item-label">{s.label}</div>
                <div className="source-mgr__item-url">{s.url}</div>
              </div>
              <div className="source-mgr__item-actions">
                <button onClick={() => toggle(s.id)} className="source-mgr__action-btn">
                  {s.active ? "Pause" : "Enable"}
                </button>
                <button onClick={() => remove(s.id)} className="source-mgr__action-btn source-mgr__action-btn--danger">✕</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
