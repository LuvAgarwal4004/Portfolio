"use client";

import dynamic from "next/dynamic";
import { usePortfolioMode } from "@/components/portfolio/PortfolioModeContext";
import {
  CleanHomeView,
  CleanAboutView,
  CleanProjectsView,
  CleanSkillsView,
  CleanExperienceView,
  CleanContactView,
} from "@/components/clean/CleanViews";

function SceneLoadingFallback() {
  return (
    <div className="grid min-h-screen place-items-center bg-[#090807] font-mono text-xs uppercase tracking-[0.22em] text-[#dfd1b8]">
      Initializing 3D Experience…
    </div>
  );
}

const DynamicHomeHorrorView = dynamic(
  () => import("@/components/horror/views/HomeHorrorView"),
  { ssr: false, loading: SceneLoadingFallback }
);
const DynamicAboutView = dynamic(
  () => import("@/components/horror/views/AboutView"),
  { ssr: false, loading: SceneLoadingFallback }
);
const DynamicProjectsView = dynamic(
  () => import("@/components/horror/views/ProjectsView"),
  { ssr: false, loading: SceneLoadingFallback }
);
const DynamicSkillsView = dynamic(
  () => import("@/components/horror/views/SkillsView"),
  { ssr: false, loading: SceneLoadingFallback }
);
const DynamicExperienceView = dynamic(
  () => import("@/components/horror/views/ExperienceView"),
  { ssr: false, loading: SceneLoadingFallback }
);
const DynamicContactView = dynamic(
  () => import("@/components/horror/views/ContactView"),
  { ssr: false, loading: SceneLoadingFallback }
);

export function HomeModeRouter() {
  const { isImmersive, isMobile } = usePortfolioMode();
  return !isMobile && isImmersive ? <DynamicHomeHorrorView /> : <CleanHomeView />;
}

export function AboutModeRouter() {
  const { isImmersive, isMobile } = usePortfolioMode();
  return !isMobile && isImmersive ? <DynamicAboutView /> : <CleanAboutView />;
}

export function ProjectsModeRouter({ displayFontFamily }) {
  const { isImmersive, isMobile } = usePortfolioMode();
  return !isMobile && isImmersive ? (
    <DynamicProjectsView displayFontFamily={displayFontFamily} />
  ) : (
    <CleanProjectsView />
  );
}

export function SkillsModeRouter({ displayFontFamily, bodyFontFamily }) {
  const { isImmersive, isMobile } = usePortfolioMode();
  return !isMobile && isImmersive ? (
    <DynamicSkillsView
      displayFontFamily={displayFontFamily}
      bodyFontFamily={bodyFontFamily}
    />
  ) : (
    <CleanSkillsView />
  );
}

export function ExperienceModeRouter({ displayFontFamily, bodyFontFamily }) {
  const { isImmersive, isMobile } = usePortfolioMode();
  return !isMobile && isImmersive ? (
    <DynamicExperienceView
      displayFontFamily={displayFontFamily}
      bodyFontFamily={bodyFontFamily}
    />
  ) : (
    <CleanExperienceView />
  );
}

export function ContactModeRouter({ displayFontFamily }) {
  const { isImmersive, isMobile } = usePortfolioMode();
  return !isMobile && isImmersive ? (
    <DynamicContactView displayFontFamily={displayFontFamily} />
  ) : (
    <CleanContactView />
  );
}
