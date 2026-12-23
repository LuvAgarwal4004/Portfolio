"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

const MOBILE_MEDIA_QUERY =
  "(max-width: 767px), (hover: none) and (pointer: coarse) and (max-width: 1023px)";

const PortfolioModeContext = createContext({
  mode: "standard",
  isImmersive: false,
  isMobile: false,
  toggleMode: () => {},
  setMode: () => {},
  fallbackToLite: () => {},
});

export function PortfolioModeProvider({ children }) {
  // Always initializes in lightweight standard mode so low-end devices & mobile load fast.
  const [rawMode, setRawMode] = useState("standard");
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_MEDIA_QUERY);
    const syncViewport = () => {
      const mobile = mq.matches || window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setRawMode("standard");
      }
    };

    syncViewport();
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", syncViewport);
      return () => mq.removeEventListener("change", syncViewport);
    }
    mq.addListener(syncViewport);
    return () => mq.removeListener(syncViewport);
  }, []);

  const setMode = useCallback(
    (next) => {
      setRawMode((prev) => {
        const resolved = typeof next === "function" ? next(prev) : next;
        return isMobile ? "standard" : resolved;
      });
    },
    [isMobile]
  );

  const toggleMode = useCallback(() => {
    if (isMobile) return;
    setRawMode((prev) => (prev === "standard" ? "immersive" : "standard"));
  }, [isMobile]);

  const fallbackToLite = useCallback(() => {
    setRawMode("standard");
  }, []);

  const effectiveMode = isMobile ? "standard" : rawMode;

  return (
    <PortfolioModeContext.Provider
      value={{
        mode: effectiveMode,
        isImmersive: effectiveMode === "immersive",
        isMobile,
        toggleMode,
        setMode,
        fallbackToLite,
      }}
    >
      {children}
    </PortfolioModeContext.Provider>
  );
}

export function usePortfolioMode() {
  return useContext(PortfolioModeContext);
}

export function PortfolioModeSwitch({ variant = "clean" }) {
  const { isImmersive, isMobile, toggleMode } = usePortfolioMode();

  if (isMobile) {
    return null;
  }

  if (variant === "immersive") {
    return (
      <>
        <button
          type="button"
          role="switch"
          aria-checked={isImmersive}
          data-interactive="true"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            toggleMode();
          }}
          className="mode-switch-3d"
          title="Return to lightweight editorial portfolio"
        >
          <span className="mode-dot-3d" aria-hidden="true" />
          <span>3D MODE</span>
          <span className="mode-sep">/</span>
          <span className="mode-alt">SWITCH TO LITE</span>
        </button>

        <style jsx>{`
          .mode-switch-3d {
            pointer-events: auto;
            display: inline-flex;
            align-items: center;
            gap: 7px;
            padding: 6px 11px;
            border-radius: 999px;
            border: 1px solid rgba(212, 185, 138, 0.45);
            background: rgba(12, 10, 9, 0.82);
            color: #efe2c8;
            font: 8px var(--font-geist-mono), monospace;
            letter-spacing: 1.3px;
            transition: border-color 0.2s ease, background 0.2s ease, color 0.2s ease;
          }
          .mode-switch-3d:hover {
            border-color: rgba(235, 202, 146, 0.88);
            background: rgba(28, 22, 16, 0.92);
            color: #fff8ea;
          }
          .mode-dot-3d {
            width: 6px;
            height: 6px;
            border-radius: 50%;
            background: #b93b3b;
            box-shadow: 0 0 8px #d44242;
          }
          .mode-sep {
            opacity: 0.45;
          }
          .mode-alt {
            color: rgba(226, 204, 166, 0.78);
          }
          @media (max-width: 767px) {
            .mode-switch-3d {
              display: none !important;
            }
          }
        `}</style>
      </>
    );
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isImmersive}
      onClick={toggleMode}
      className="hidden md:inline-flex group items-center gap-2 rounded-full border border-[#d4cdc0] bg-[#fbf9f4] px-3 py-1.5 text-[11px] font-medium tracking-wide text-[#24221f] shadow-xs transition-colors hover:border-[#8c2d25] hover:bg-white cursor-pointer"
      title="Switch to interactive 3D animated experience"
    >
      <span className="inline-block h-2 w-2 rounded-full bg-[#2e7d4f]" aria-hidden="true" />
      <span className="font-mono text-[10px] uppercase tracking-wider text-[#5a554c]">
        Lite
      </span>
      <span className="text-[#c5bdb0]">/</span>
      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#8c2d25] group-hover:underline">
        3D Experience ↗
      </span>
    </button>
  );
}
