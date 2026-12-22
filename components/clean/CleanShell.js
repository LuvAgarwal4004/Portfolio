"use client";

import Image from "next/image";
import Link from "next/link";
import { CLEAN_NAV, PROFILE } from "@/components/portfolio/portfolioData";
import { PortfolioModeSwitch, usePortfolioMode } from "@/components/portfolio/PortfolioModeContext";

export default function CleanShell({ activeId = "home", children }) {
  const { isMobile, setMode } = usePortfolioMode();

  return (
    <div className="min-h-screen bg-[#f6f3ec] text-[#171614] selection:bg-[#8c2d25] selection:text-[#faf7f0]">
      <header className="sticky top-0 z-40 border-b border-[#dfd9ce] bg-[#f6f3ec]/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-4 py-3 sm:px-8 sm:py-3.5">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-3 text-[#171614] no-underline transition-opacity hover:opacity-80"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center border border-[#171614] bg-[#fdfcf9] p-1">
              <Image
                src="/logo.png"
                alt={`${PROFILE.name} monogram`}
                width={32}
                height={32}
                className="h-full w-full object-contain"
                priority
              />
            </span>
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="truncate text-sm font-semibold tracking-tight">{PROFILE.name}</span>
              <span className="truncate font-mono text-[10px] tracking-wider text-[#6e675c]">
                {PROFILE.origin}
              </span>
            </span>
          </Link>

          <nav
            className="order-3 flex w-full flex-wrap items-center gap-1 border-t border-[#e5dfd4] pt-2 md:order-2 md:w-auto md:flex-nowrap md:gap-1.5 md:border-t-0 md:pt-0"
            aria-label="Primary Portfolio Navigation"
          >
            {CLEAN_NAV.map((item) => {
              const isActive = item.id === activeId;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`whitespace-nowrap rounded-sm px-2.5 py-1.5 text-[11px] font-medium tracking-wide transition-colors sm:text-xs ${
                    isActive
                      ? "bg-[#171614] text-[#f6f3ec]"
                      : "text-[#544f46] hover:bg-[#ebe5d9] hover:text-[#171614]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {!isMobile && (
            <div className="hidden md:order-3 md:block">
              <PortfolioModeSwitch variant="clean" />
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-14">{children}</main>

      <footer className="border-t border-[#dfd9ce] bg-[#f1ede3]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-7 text-xs text-[#635e56] sm:flex-row sm:items-center sm:px-8 sm:py-8">
          <div className="flex flex-col gap-1">
            <span className="font-medium text-[#171614]">
              {PROFILE.name} — Portfolio Archive
            </span>
            <span>Built lightweight for fast reading across all devices.</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://github.com/LuvAgarwal4004"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[11px] font-medium text-[#171614] underline decoration-[#c7bfb0] underline-offset-4 hover:decoration-[#8c2d25]"
            >
              GitHub ↗
            </a>
            {!isMobile && (
              <button
                type="button"
                onClick={() => setMode("immersive")}
                className="hidden md:inline-block cursor-pointer rounded-sm border border-[#ccc3b4] bg-[#faf8f2] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#8c2d25] transition-colors hover:border-[#8c2d25] hover:bg-white"
              >
                Launch 3D Experience ↗
              </button>
            )}
          </div>
        </div>
      </footer>

      <style jsx global>{`
        html,
        body {
          margin: 0;
          padding: 0;
          background: #f6f3ec;
          color: #171614;
          overflow-x: hidden;
          overflow-y: auto;
        }
      `}</style>
    </div>
  );
}
