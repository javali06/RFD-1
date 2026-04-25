/**
 * AppLauncher
 * ───────────
 * Bottom dock.  Renders one button per app in the registry.
 * Clicking a button calls openWindow() from WindowContext.
 * Minimized windows show a dot indicator under their icon.
 */

import React from "react";
import { useWindows }   from "../../context/WindowContext";
import { APP_REGISTRY } from "../../store/appRegistry";
import "./AppLauncher.css";

export default function AppLauncher() {
  const { openWindow, windows } = useWindows();

  // Build a quick lookup: appId → window state
  const winByApp = Object.fromEntries(windows.map(w => [w.appId, w]));

  return (
    <nav className="dock" aria-label="Application dock">
      {APP_REGISTRY.map(app => {
        const win        = winByApp[app.id];
        const isOpen     = !!win;
        const isActive   = isOpen && !win.isMinimized;

        return (
          <button
            key={app.id}
            className={`dock__item ${isActive ? "dock__item--active" : ""}`}
            onClick={() => openWindow(app.id, app.label, { size: app.defaultSize })}
            title={app.description}
            aria-label={app.label}
          >
            <span className="dock__icon">{app.icon}</span>
            <span className="dock__label">{app.label}</span>

            {/* Running indicator dot */}
            {isOpen && <span className="dock__dot" aria-hidden="true" />}
          </button>
        );
      })}
    </nav>
  );
}
