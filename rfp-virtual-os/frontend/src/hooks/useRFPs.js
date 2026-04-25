/**
 * useRFPs
 * ───────
 * Shared hook that fetches RFP data from the backend and exposes
 * pipeline-trigger functionality.
 *
 * Used by:
 *   - RFPDashboard  (reads rfps, apiRFPs, loading, error)
 *   - PipelineRunner (reads + calls triggerPipeline)
 *
 * State shape:
 *   rfps          — raw array from GET /rfps
 *   loading       — true while a fetch is in flight
 *   error         — string message if last fetch failed, else null
 *   pipelineState — { running, result, log, step }
 *
 * Actions:
 *   refresh()               — re-fetch GET /rfps
 *   triggerPipeline(urls)   — POST /run-pipeline then refresh
 */

import { useState, useEffect, useCallback, useRef } from "react";
import api from "../api/api";

// ── Derive KPIs from raw rfp records ─────────────────────────────────────────

export function deriveKPIs(rfps) {
  if (!rfps.length) return { total: 0, avgScore: "—", active: 0 };

  const scores = rfps
    .map(r => r.output_json?.score)
    .filter(s => typeof s === "number");

  const avgScore = scores.length
    ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)
    : "—";

  return {
    total:    rfps.length,
    active:   rfps.length,          // all stored records are "active" in this model
    avgScore,
  };
}

// ── Hook ─────────────────────────────────────────────────────────────────────

const STAGE_STEPS = ["Fetch Sources", "Send to Agent", "Receive Results", "Store to DB"];

export function useRFPs() {
  const [rfps,    setRfps]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  // Pipeline sub-state
  const [pipelineRunning, setPipelineRunning] = useState(false);
  const [pipelineResult,  setPipelineResult]  = useState(null);
  const [pipelineLog,     setPipelineLog]     = useState([]);
  const [pipelineStep,    setPipelineStep]    = useState(-1);

  // Ref so addLog inside runPipeline always sees the latest log
  const logRef = useRef([]);

  const addLog = useCallback((msg, type = "info") => {
    const entry = { msg, type, time: new Date().toLocaleTimeString() };
    logRef.current = [...logRef.current, entry];
    setPipelineLog([...logRef.current]);
  }, []);

  // ── Fetch /rfps ────────────────────────────────────────────────────────────

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data, error: err } = await api.getRFPs();

    if (err) {
      setError(err);
      // Keep whatever we had before rather than blanking the UI
    } else {
      setRfps(data);
    }

    setLoading(false);
  }, []);

  // Initial load
  useEffect(() => { refresh(); }, [refresh]);

  // ── Trigger /run-pipeline ──────────────────────────────────────────────────

  const triggerPipeline = useCallback(async (urls = []) => {
    setPipelineRunning(true);
    setPipelineResult(null);
    logRef.current = [];
    setPipelineLog([]);
    setPipelineStep(0);

    addLog(`Starting pipeline with ${urls.length || "existing"} source(s)…`, "info");

    // Animate through the 4 logical steps before the real call returns
    for (let i = 0; i < STAGE_STEPS.length; i++) {
      setPipelineStep(i);
      addLog(`Step ${i + 1}: ${STAGE_STEPS[i]}`, "step");
      await new Promise(r => setTimeout(r, 500));
    }

    const { data, error: err } = await api.runPipeline(urls);

    if (err) {
      addLog(`Pipeline error: ${err}`, "error");
      setPipelineResult({ status: "error", message: err });
    } else {
      addLog(`✓ ${data.message}`, "success");
      setPipelineResult(data);
      // Refresh the RFP list so Dashboard reflects new records
      await refresh();
    }

    setPipelineStep(-1);
    setPipelineRunning(false);
  }, [addLog, refresh]);

  return {
    // Data
    rfps,
    loading,
    error,
    kpis: deriveKPIs(rfps),

    // Actions
    refresh,
    triggerPipeline,

    // Pipeline sub-state
    pipeline: {
      running: pipelineRunning,
      result:  pipelineResult,
      log:     pipelineLog,
      step:    pipelineStep,
      stages:  STAGE_STEPS,
    },
  };
}
