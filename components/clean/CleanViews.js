"use client";

import CleanShell from "@/components/clean/CleanShell";
import {
  HeroSection,
  ProjectsSection,
  SkillsSection,
  AboutSection,
  ExperienceSection,
  ContactSection,
} from "@/components/clean/CleanSections";

export function CleanHomeView() {
  return (
    <CleanShell activeId="home">
      <HeroSection />
      <ProjectsSection showHeaderLink />
      <SkillsSection showHeaderLink />
      <AboutSection showHeaderLink />
      <ExperienceSection showHeaderLink />
      <ContactSection showHeaderLink />
    </CleanShell>
  );
}

export function CleanAboutView() {
  return (
    <CleanShell activeId="about">
      <AboutSection />
    </CleanShell>
  );
}

export function CleanProjectsView() {
  return (
    <CleanShell activeId="projects">
      <ProjectsSection />
    </CleanShell>
  );
}

export function CleanSkillsView() {
  return (
    <CleanShell activeId="skills">
      <SkillsSection />
    </CleanShell>
  );
}

export function CleanExperienceView() {
  return (
    <CleanShell activeId="experience">
      <ExperienceSection />
    </CleanShell>
  );
}

export function CleanContactView() {
  return (
    <CleanShell activeId="contact">
      <ContactSection />
    </CleanShell>
  );
}
