/**
 * APP_REGISTRY
 * ────────────
 * Defines every application that can be launched on the Virtual Desktop.
 *
 * Fields:
 *   id          – unique key, also used as window appId
 *   label       – display name in launcher + title bar
 *   icon        – emoji icon (placeholder until real icons are added)
 *   description – short tooltip text
 *   defaultSize – { width, height } initial window size
 *   component   – lazy-loaded React component (populated in Step 3)
 */

export const APP_REGISTRY = [
  {
    id:          "rfp-dashboard",
    label:       "RFP Dashboard",
    icon:        "📋",
    description: "View and manage RFP pipeline outputs",
    defaultSize: { width: 1000, height: 620 },
  },
  {
    id:          "meeting",
    label:       "Meeting Room",
    icon:        "🎙️",
    description: "Collaborative meeting workspace",
    defaultSize: { width: 860, height: 560 },
  },
  {
    id:          "pipeline",
    label:       "Pipeline Runner",
    icon:        "⚙️",
    description: "Trigger and monitor the RFP processing pipeline",
    defaultSize: { width: 720, height: 480 },
  },
  {
    id:          "sources",
    label:       "Source Manager",
    icon:        "🔗",
    description: "Add and manage RFP source URLs",
    defaultSize: { width: 640, height: 420 },
  },
];

/** Look up an app definition by its id */
export function getApp(id) {
  return APP_REGISTRY.find(a => a.id === id) ?? null;
}
