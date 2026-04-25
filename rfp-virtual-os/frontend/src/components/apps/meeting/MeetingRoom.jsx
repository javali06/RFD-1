/**
 * MeetingRoom
 * ───────────
 * Microsoft Teams-inspired meeting UI for RFP collaboration.
 * Layout:
 *   Left sidebar: participant list + chat
 *   Center: video grid + toolbar
 *   Right: notes panel + widgets
 */

import React, { useState } from "react";
import "./MeetingRoom.css";

// ── Mock data ────────────────────────────────────────────────────────────────

const PARTICIPANTS = [
  { id: 1, name: "Kavya Patel",   role: "BD Lead",       initials: "KP", color: "#6c3bff", muted: false, video: true,  speaking: true  },
  { id: 2, name: "Leon Chen",     role: "Tech Analyst",  initials: "LC", color: "#2563eb", muted: true,  video: true,  speaking: false },
  { id: 3, name: "Rachel Moore",  role: "Compliance",    initials: "RM", color: "#0d9488", muted: false, video: false, speaking: false },
  { id: 4, name: "Sam Kim",       role: "Capture Mgr",   initials: "SK", color: "#d97706", muted: true,  video: false, speaking: false },
  { id: 5, name: "David Osei",    role: "Pricing Lead",  initials: "DO", color: "#e11d48", muted: false, video: true,  speaking: false },
];

const CHAT_MESSAGES = [
  { user: "KP", name: "Kavya",  text: "Let's start with RFP-2401 scoring review",          time: "10:02" },
  { user: "LC", name: "Leon",   text: "Technical fit is 88 — strong. Timeline tight though", time: "10:03" },
  { user: "RM", name: "Rachel", text: "FedRAMP High scope needs Director sign-off per Rule 001", time: "10:04" },
  { user: "SK", name: "Sam",    text: "We have incumbent data — recommend –15 score adj.",  time: "10:05" },
  { user: "DO", name: "David",  text: "Price model done. Competitive range: $3.8–4.6M ✅",  time: "10:06" },
];

const WIDGETS = [
  { id: "score",    label: "Live Score",    value: "91",    unit: "/100", color: "violet", icon: "📊" },
  { id: "deadline", label: "Submission",    value: "14",    unit: "days", color: "amber",  icon: "📅" },
  { id: "team",     label: "Team Size",     value: "5",     unit: "pax",  color: "blue",   icon: "👥" },
  { id: "value",    label: "RFP Value",     value: "$4.2M", unit: "",     color: "teal",   icon: "💰" },
];

const NOTES = [
  "✅ FedRAMP High authorization confirmed with CTO",
  "⚠️ Teaming agreement with CyberShield needed by Friday",
  "📋 Past performance matrix: 3 of 5 references cleared",
  "💡 Pricing: submit at $4.1M — 12% below ceiling",
  "🔴 ACTION: Rachel to file HIL-041 by EOD",
];

// ── Component ────────────────────────────────────────────────────────────────

export default function MeetingRoom() {
  const [chatInput, setChatInput]     = useState("");
  const [messages, setMessages]       = useState(CHAT_MESSAGES);
  const [micOn, setMicOn]             = useState(true);
  const [camOn, setCamOn]             = useState(true);
  const [noteText, setNoteText]       = useState(NOTES.join("\n"));
  const [activeTab, setActiveTab]     = useState("chat");

  const sendMessage = () => {
    if (!chatInput.trim()) return;
    setMessages(prev => [...prev, {
      user: "KP", name: "You",
      text: chatInput.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }]);
    setChatInput("");
  };

  return (
    <div className="meeting">

      {/* ── Meeting header bar ─────────────────────────────────────── */}
      <div className="meeting__topbar">
        <div className="meeting__topbar-left">
          <span className="meeting__rec-dot" />
          <span className="meeting__rec-label">REC</span>
          <span className="meeting__title">RFP-2401 Capture Review</span>
          <span className="meeting__duration">00:23:41</span>
        </div>
        <div className="meeting__topbar-right">
          <span className="meeting__rfp-chip">📋 RFP-2401</span>
          <span className="meeting__rfp-chip meeting__rfp-chip--green">Score: 91</span>
          <button className="meeting__end-btn">✕ End</button>
        </div>
      </div>

      {/* ── Main body ──────────────────────────────────────────────── */}
      <div className="meeting__body">

        {/* LEFT: Participants + Chat ─────────────────────────────── */}
        <div className="meeting__sidebar">
          <div className="meeting__sidebar-tabs">
            {["chat", "people"].map(tab => (
              <button
                key={tab}
                className={`meeting__tab ${activeTab === tab ? "meeting__tab--active" : ""}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === "chat" ? "💬 Chat" : "👥 People"}
              </button>
            ))}
          </div>

          {activeTab === "people" ? (
            /* Participant list */
            <div className="meeting__people">
              {PARTICIPANTS.map(p => (
                <div key={p.id} className={`meeting__person ${p.speaking ? "meeting__person--speaking" : ""}`}>
                  <div className="meeting__person-avatar" style={{ background: p.color }}>
                    {p.initials}
                    {p.speaking && <span className="meeting__speak-ring" />}
                  </div>
                  <div className="meeting__person-info">
                    <div className="meeting__person-name">{p.name}</div>
                    <div className="meeting__person-role">{p.role}</div>
                  </div>
                  <div className="meeting__person-icons">
                    {p.muted  && <span title="Muted">🔇</span>}
                    {!p.video && <span title="Camera off">📷</span>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Chat */
            <div className="meeting__chat">
              <div className="meeting__chat-messages">
                {messages.map((m, i) => (
                  <div key={i} className="meeting__chat-msg">
                    <div className="meeting__chat-meta">
                      <span className="meeting__chat-name">{m.name}</span>
                      <span className="meeting__chat-time">{m.time}</span>
                    </div>
                    <div className="meeting__chat-text">{m.text}</div>
                  </div>
                ))}
              </div>
              <div className="meeting__chat-input-wrap">
                <input
                  className="meeting__chat-input"
                  placeholder="Type a message…"
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendMessage()}
                />
                <button className="meeting__chat-send" onClick={sendMessage}>➤</button>
              </div>
            </div>
          )}
        </div>

        {/* CENTER: Video grid + toolbar ──────────────────────────── */}
        <div className="meeting__stage">
          {/* Video grid */}
          <div className="meeting__video-grid">
            {PARTICIPANTS.map(p => (
              <div key={p.id} className={`meeting__tile ${p.speaking ? "meeting__tile--speaking" : ""} ${p.id === 1 ? "meeting__tile--main" : ""}`}>
                {p.video ? (
                  <div className="meeting__tile-video">
                    <div className="meeting__tile-avatar-bg" style={{ background: p.color }}>
                      <span>{p.initials}</span>
                    </div>
                    <div className="meeting__tile-scanline" />
                  </div>
                ) : (
                  <div className="meeting__tile-novideo" style={{ background: `${p.color}22` }}>
                    <div className="meeting__tile-av-ring" style={{ background: p.color }}>{p.initials}</div>
                  </div>
                )}
                <div className="meeting__tile-name">
                  {p.speaking && <span className="meeting__tile-speak-icon">🔊</span>}
                  {p.name}
                  {p.muted && <span className="meeting__tile-muted">🔇</span>}
                </div>
              </div>
            ))}
          </div>

          {/* Toolbar */}
          <div className="meeting__toolbar">
            <button
              className={`meeting__tool-btn ${!micOn ? "meeting__tool-btn--off" : ""}`}
              onClick={() => setMicOn(v => !v)}
              title={micOn ? "Mute" : "Unmute"}
            >
              <span>{micOn ? "🎙️" : "🔇"}</span>
              <span>{micOn ? "Mute" : "Unmute"}</span>
            </button>
            <button
              className={`meeting__tool-btn ${!camOn ? "meeting__tool-btn--off" : ""}`}
              onClick={() => setCamOn(v => !v)}
            >
              <span>{camOn ? "📹" : "📷"}</span>
              <span>{camOn ? "Video" : "No Video"}</span>
            </button>
            <button className="meeting__tool-btn">
              <span>🖥️</span><span>Share</span>
            </button>
            <button className="meeting__tool-btn">
              <span>✋</span><span>Raise</span>
            </button>
            <button className="meeting__tool-btn">
              <span>⋯</span><span>More</span>
            </button>
          </div>
        </div>

        {/* RIGHT: Notes + Widgets ────────────────────────────────── */}
        <div className="meeting__right-panel">
          {/* Widgets */}
          <div className="meeting__widgets-section">
            <div className="meeting__panel-title">📌 Context Widgets</div>
            <div className="meeting__widgets-grid">
              {WIDGETS.map(w => (
                <div key={w.id} className={`meeting__widget meeting__widget--${w.color}`}>
                  <div className="meeting__widget-icon">{w.icon}</div>
                  <div className="meeting__widget-value">{w.value}<span>{w.unit}</span></div>
                  <div className="meeting__widget-label">{w.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="meeting__notes-section">
            <div className="meeting__panel-title">📝 Meeting Notes</div>
            <textarea
              className="meeting__notes-area"
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
              placeholder="Type meeting notes here…"
            />
            <div className="meeting__notes-actions">
              <button className="meeting__notes-btn">💾 Save</button>
              <button className="meeting__notes-btn">📤 Export</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
