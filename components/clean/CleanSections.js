"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import {
  PROFILE,
  PROJECTS_DATA,
  SKILLS_DATA,
  EXPERIENCE_DATA,
  CONTACT_DATA,
} from "@/components/portfolio/portfolioData";

function SectionHeader({ index, eyebrow, title, hrefLabel, href }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-2.5 border-b border-[#dfd9ce] pb-3.5 sm:mb-8 sm:gap-4 sm:pb-4">
      <div className="min-w-0">
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#8c2d25] sm:text-[11px]">
          {index} / {eyebrow}
        </span>
        <h2 className="mt-1.5 font-serif text-[1.45rem] font-normal tracking-tight text-[#171614] sm:text-3xl">
          {title}
        </h2>
      </div>
      {href && hrefLabel && (
        <Link
          href={href}
          className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-[#5a554c] underline decoration-[#cfc8ba] underline-offset-4 transition-colors hover:text-[#171614] hover:decoration-[#8c2d25]"
        >
          {hrefLabel} →
        </Link>
      )}
    </div>
  );
}

export function HeroSection() {
  return (
    <section className="grid items-center gap-8 border-b border-[#dfd9ce] pb-10 lg:grid-cols-12 lg:gap-12 lg:pb-12">
      <div className="min-w-0 lg:col-span-8">
        <div className="mb-4 inline-flex max-w-full items-start gap-2 rounded-sm border border-[#dfd9ce] bg-[#fdfcf9] px-3 py-1.5 font-mono text-[10px] leading-relaxed uppercase tracking-wider text-[#5e584e] sm:items-center sm:py-1 sm:text-[11px] sm:tracking-widest">
          <span className="mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#8c2d25] sm:mt-0" />
          <span>{PROFILE.tagline}</span>
        </div>

        <h1 className="font-serif text-[1.9rem] font-normal leading-[1.15] tracking-tight text-[#171614] sm:text-5xl sm:leading-[1.12]">
          {PROFILE.headline}
        </h1>

        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#4f4a42] sm:mt-5 sm:text-lg">
          {PROFILE.subheadline}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-7 sm:gap-3">
          <Link
            href="/projects"
            className="rounded-sm bg-[#171614] px-4 py-2.5 text-xs font-medium tracking-wide text-[#f6f3ec] transition-colors hover:bg-[#8c2d25] sm:px-5"
          >
            View All Projects
          </Link>
          <Link
            href="/about"
            className="rounded-sm border border-[#cec6b7] bg-[#fdfcf9] px-4 py-2.5 text-xs font-medium tracking-wide text-[#171614] transition-colors hover:border-[#171614] sm:px-5"
          >
            Read Background
          </Link>
          <Link
            href="/contact"
            className="rounded-sm border border-[#cec6b7] bg-[#fdfcf9] px-4 py-2.5 text-xs font-medium tracking-wide text-[#171614] transition-colors hover:border-[#8c2d25] hover:text-[#8c2d25] sm:px-5"
          >
            Contact Details
          </Link>
        </div>

        <dl className="mt-7 grid grid-cols-1 gap-3.5 border-t border-[#e5dfd4] pt-5 sm:mt-9 sm:grid-cols-3 sm:gap-4 sm:pt-6">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-[#7d766a]">
              Based In
            </dt>
            <dd className="mt-1 text-sm font-medium text-[#171614]">{PROFILE.origin}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-[#7d766a]">
              Primary Stack
            </dt>
            <dd className="mt-1 text-sm font-medium text-[#171614]">
              MERN, Next.js &amp; React Native
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-widest text-[#7d766a]">
              Active Exploration
            </dt>
            <dd className="mt-1 text-sm font-medium text-[#171614]">
              Cybersecurity (OSINT &amp; Networking)
            </dd>
          </div>
        </dl>
      </div>

      <div className="lg:col-span-4">
        <div className="mx-auto w-full max-w-[340px] overflow-hidden rounded-sm border border-[#d6cfc1] bg-[#fdfcf9] p-3 lg:mx-0 lg:max-w-none">
          <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-[#eae4d7]">
            <Image
              src={PROFILE.photo}
              alt={`${PROFILE.name} portrait`}
              fill
              sizes="(max-width: 1024px) 100vw, 340px"
              className="object-cover object-top"
              priority
            />
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-[#ebe5da] pt-2.5 font-mono text-[10px] uppercase tracking-wider text-[#635e56]">
            <span>{PROFILE.name}</span>
            <span>ARCHIVED // 2026</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ProjectsSection({ showHeaderLink = false }) {
  const [filter, setFilter] = useState("all");

  const filtered =
    filter === "all"
      ? PROJECTS_DATA
      : PROJECTS_DATA.filter((p) => p.category === filter);

  return (
    <section className="border-b border-[#dfd9ce] py-9 sm:py-12">
      <SectionHeader
        index="02"
        eyebrow="Selected Work"
        title="Production websites, marketplaces & mobile tools."
        href={showHeaderLink ? "/projects" : null}
        hrefLabel={showHeaderLink ? "Open Projects Page" : null}
      />

      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Project categories">
        {[
          { key: "all", label: `All (${PROJECTS_DATA.length})` },
          { key: "web", label: "Web Platforms" },
          { key: "mobile", label: "Mobile & AI" },
        ].map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.key)}
              className={`cursor-pointer rounded-sm border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                active
                  ? "border-[#171614] bg-[#171614] text-[#f6f3ec]"
                  : "border-[#d4cdc0] bg-[#fdfcf9] text-[#5a554c] hover:border-[#171614] hover:text-[#171614]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 sm:gap-5 md:grid-cols-2">
        {filtered.map((project) => (
          <article
            key={project.id}
            className="flex min-w-0 flex-col justify-between rounded-sm border border-[#dbd4c6] bg-[#fdfcf9] p-4 transition-colors hover:border-[#9e9585] sm:p-6"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-medium text-[#8c2d25]">
                  PROJECT {project.code}
                </span>
                <span className="rounded-sm bg-[#efeadd] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#4f4a42]">
                  {project.category === "mobile" ? "Mobile / AI" : "Full-Stack Web"}
                </span>
              </div>

              <h3 className="mt-2 font-serif text-xl font-normal text-[#171614] sm:text-2xl">
                {project.name}
              </h3>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-[#6e675c]">
                {project.subtitle}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-[#3a3630]">
                {project.description}
              </p>

              <ul className="mt-4 flex flex-wrap gap-1.5">
                {project.highlights.map((item) => (
                  <li
                    key={item}
                    className="rounded-sm border border-[#e0d8c8] bg-[#f6f3ec] px-2.5 py-1 text-[11px] font-medium text-[#2c2925]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#ebe5da] pt-4">
              <a
                href={project.gitUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#cec6b7] bg-[#f6f3ec] px-3 py-1.5 font-mono text-[11px] font-medium text-[#171614] transition-colors hover:border-[#171614] hover:bg-white"
              >
                <span>GitHub Repo</span>
                <span aria-hidden="true">↗</span>
              </a>

              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-sm bg-[#8c2d25] px-3 py-1.5 font-mono text-[11px] font-medium text-[#faf7f0] transition-colors hover:bg-[#6f211b]"
                >
                  <span>Live Site</span>
                  <span aria-hidden="true">↗</span>
                </a>
              ) : (
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#8a8275]">
                  Repository / Mobile Archive
                </span>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function SkillsSection({ showHeaderLink = false }) {
  return (
    <section className="border-b border-[#dfd9ce] py-9 sm:py-12">
      <SectionHeader
        index="03"
        eyebrow="Capabilities"
        title="Core technical stack & disciplines."
        href={showHeaderLink ? "/skills" : null}
        hrefLabel={showHeaderLink ? "Open Skills Page" : null}
      />

      <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
        {SKILLS_DATA.map((skill) => (
          <div
            key={skill.id}
            className="flex min-w-0 flex-col justify-between rounded-sm border border-[#dbd4c6] bg-[#fdfcf9] p-4 sm:p-6"
          >
            <div>
              <span className="font-mono text-[11px] font-semibold tracking-widest text-[#8c2d25]">
                TRACK {skill.numeral}
              </span>
              <h3 className="mt-2 font-serif text-xl font-normal text-[#171614]">
                {skill.title}
              </h3>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {skill.tools.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-sm border border-[#d6cebe] bg-[#eee8db] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#1c1a17]"
                  >
                    {tool}
                  </span>
                ))}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#423d36]">
                {skill.summary}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AboutSection({ showHeaderLink = false }) {
  return (
    <section className="border-b border-[#dfd9ce] py-9 sm:py-12">
      <SectionHeader
        index="01"
        eyebrow="Behind The Screen"
        title="Background & engineering curiosity."
        href={showHeaderLink ? "/about" : null}
        hrefLabel={showHeaderLink ? "Open Full Bio Page" : null}
      />

      <div className="grid gap-6 sm:gap-8 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 lg:col-span-8">
          {PROFILE.paragraphs.map((para, idx) => (
            <p key={idx} className="text-[15px] leading-relaxed text-[#2f2c27]">
              {para}
            </p>
          ))}
        </div>

        <aside className="min-w-0 rounded-sm border border-[#dbd4c6] bg-[#fdfcf9] p-4 sm:p-6 lg:col-span-4">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#8c2d25]">
            Quick Profile
          </span>
          <dl className="mt-4 space-y-4 text-sm">
            <div className="border-b border-[#ebe5da] pb-3">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-[#7d766a]">
                Full Name
              </dt>
              <dd className="mt-1 font-medium text-[#171614]">{PROFILE.name}</dd>
            </div>
            <div className="border-b border-[#ebe5da] pb-3">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-[#7d766a]">
                Hometown
              </dt>
              <dd className="mt-1 font-medium text-[#171614]">{PROFILE.origin}</dd>
            </div>
            <div className="border-b border-[#ebe5da] pb-3">
              <dt className="font-mono text-[10px] uppercase tracking-wider text-[#7d766a]">
                Academic Path
              </dt>
              <dd className="mt-1 font-medium text-[#171614]">{PROFILE.education}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-[#7d766a]">
                Core Focus
              </dt>
              <dd className="mt-1 font-medium text-[#171614]">{PROFILE.currentFocus}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}

export function ExperienceSection({ showHeaderLink = false }) {
  const [openId, setOpenId] = useState("statutide");

  return (
    <section className="border-b border-[#dfd9ce] py-9 sm:py-12">
      <SectionHeader
        index="04"
        eyebrow="Field Notes"
        title="Progression & milestones."
        href={showHeaderLink ? "/experience" : null}
        hrefLabel={showHeaderLink ? "Open Experience Page" : null}
      />

      <div className="space-y-4">
        {EXPERIENCE_DATA.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className="rounded-sm border border-[#dbd4c6] bg-[#fdfcf9] p-4 transition-colors hover:border-[#b3aa99] sm:p-5"
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? "" : item.id)}
                className="flex w-full cursor-pointer items-start justify-between gap-3 text-left sm:gap-4"
                aria-expanded={isOpen}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-mono text-[11px] font-semibold text-[#8c2d25]">
                      ENTRY {item.code}
                    </span>
                    <span className="font-mono text-[11px] text-[#7d766a]">
                      {item.subtitle}
                    </span>
                  </div>
                  <h3 className="mt-1 font-serif text-lg text-[#171614] sm:text-xl">{item.era}</h3>
                </div>
                <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-[#5a554c]">
                  {isOpen ? "Hide [-]" : "Details [+]"}
                </span>
              </button>

              <p className="mt-3 text-sm leading-relaxed text-[#423d36]">{item.summary}</p>

              {isOpen && (
                <div className="mt-4 border-t border-[#ebe5da] pt-4">
                  <ul className="space-y-2 text-sm text-[#2f2c27]">
                    {item.notes.map((note, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8c2d25]" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-sm border border-[#dfd8c8] bg-[#f6f3ec] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#4f4a42]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function ContactSection({ showHeaderLink = false }) {
  const handleCopy = async (label, value) => {
    try {
      await navigator.clipboard?.writeText(value);
      toast.success(`${label} copied`);
    } catch {
      // Clipboard blocked in restricted browser contexts.
    }
  };

  return (
    <section className="py-9 sm:py-12">
      <SectionHeader
        index="05"
        eyebrow="Direct Channels"
        title="Reach out or inspect the source."
        href={showHeaderLink ? "/contact" : null}
        hrefLabel={showHeaderLink ? "Open Contact Page" : null}
      />

      <div className="grid gap-6 sm:gap-8 lg:grid-cols-12">
        <div className="min-w-0 rounded-sm border border-[#dbd4c6] bg-[#fdfcf9] p-4 sm:p-6 lg:col-span-5">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#8c2d25]">
            Open For Work &amp; Collaboration
          </span>
          <h3 className="mt-2 font-serif text-xl font-normal text-[#171614] sm:text-2xl">
            Let&apos;s build something meaningful.
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#4f4a42]">
            Whether you need a production website, custom full-stack build, bug &amp; security audit,
            or want to collaborate on web, mobile, or security engineering work, all verified channels
            are listed directly beside this note.
          </p>
        </div>

        <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:col-span-7">
          {CONTACT_DATA.map((entry) => (
            <div
              key={entry.key}
              className="flex min-w-0 flex-col justify-between rounded-sm border border-[#dbd4c6] bg-[#fdfcf9] p-4 sm:p-5"
            >
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#7d766a]">
                  {entry.label}
                </span>
                <p className="mt-2 break-all font-mono text-sm font-semibold text-[#171614]">
                  {entry.value}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                {entry.href ? (
                  <a
                    href={entry.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[11px] font-medium text-[#8c2d25] underline underline-offset-4 hover:text-[#171614]"
                  >
                    Visit Profile ↗
                  </a>
                ) : null}
                <button
                  type="button"
                  onClick={() => handleCopy(entry.label, entry.value)}
                  className="cursor-pointer font-mono text-[11px] text-[#5a554c] underline decoration-[#d6cfc1] underline-offset-4 hover:text-[#171614]"
                >
                  Copy
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
