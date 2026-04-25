/**
 * AppShell
 * ────────
 * Routes appId → real app component.
 */

import React from "react";
import { getApp }        from "../../store/appRegistry";
import RFPDashboard      from "../apps/rfp/RFPDashboard";
import MeetingRoom       from "../apps/meeting/MeetingRoom";
import PipelineRunner    from "../apps/pipeline/PipelineRunner";
import SourceManager     from "../apps/sources/SourceManager";
import "./AppShell.css";

const APP_MAP = {
  "rfp-dashboard": RFPDashboard,
  "meeting":       MeetingRoom,
  "pipeline":      PipelineRunner,
  "sources":       SourceManager,
};

export default function AppShell({ appId }) {
  const Component = APP_MAP[appId];
  const app = getApp(appId);

  if (Component) return <Component />;

  return (
    <div className="app-shell-placeholder">
      <span className="app-shell-placeholder__icon">{app?.icon ?? "🗂"}</span>
      <h2 className="app-shell-placeholder__name">{app?.label ?? appId}</h2>
      <p className="app-shell-placeholder__hint">No component registered</p>
    </div>
  );
}
