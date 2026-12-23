"use client";

import { Component } from "react";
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

class ImmersiveSceneBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Fall back gracefully to the lightweight editorial view if 3D chunk or WebGL fails.
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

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
  return !isMobile && isImmersive ? (
    <ImmersiveSceneBoundary fallback={<CleanHomeView />}>
      <DynamicHomeHorrorView />
    </ImmersiveSceneBoundary>
  ) : (
    <CleanHomeView />
  );
}

export function AboutModeRouter() {
  const { isImmersive, isMobile } = usePortfolioMode();
  return !isMobile && isImmersive ? (
    <ImmersiveSceneBoundary fallback={<CleanAboutView />}>
      <DynamicAboutView />
    </ImmersiveSceneBoundary>
  ) : (
    <CleanAboutView />
  );
}

export function ProjectsModeRouter({ displayFontFamily }) {
  const { isImmersive, isMobile } = usePortfolioMode();
  return !isMobile && isImmersive ? (
    <ImmersiveSceneBoundary fallback={<CleanProjectsView />}>
      <DynamicProjectsView displayFontFamily={displayFontFamily} />
    </ImmersiveSceneBoundary>
  ) : (
    <CleanProjectsView />
  );
}

export function SkillsModeRouter({ displayFontFamily, bodyFontFamily }) {
  const { isImmersive, isMobile } = usePortfolioMode();
  return !isMobile && isImmersive ? (
    <ImmersiveSceneBoundary fallback={<CleanSkillsView />}>
      <DynamicSkillsView
        displayFontFamily={displayFontFamily}
        bodyFontFamily={bodyFontFamily}
      />
    </ImmersiveSceneBoundary>
  ) : (
    <CleanSkillsView />
  );
}

export function ExperienceModeRouter({ displayFontFamily, bodyFontFamily }) {
  const { isImmersive, isMobile } = usePortfolioMode();
  return !isMobile && isImmersive ? (
    <ImmersiveSceneBoundary fallback={<CleanExperienceView />}>
      <DynamicExperienceView
        displayFontFamily={displayFontFamily}
        bodyFontFamily={bodyFontFamily}
      />
    </ImmersiveSceneBoundary>
  ) : (
    <CleanExperienceView />
  );
}

export function ContactModeRouter({ displayFontFamily }) {
  const { isImmersive, isMobile } = usePortfolioMode();
  return !isMobile && isImmersive ? (
    <ImmersiveSceneBoundary fallback={<CleanContactView />}>
      <DynamicContactView displayFontFamily={displayFontFamily} />
    </ImmersiveSceneBoundary>
  ) : (
    <CleanContactView />
  );
}
