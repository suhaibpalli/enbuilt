"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";
import { PROJECTS_DATA } from "@/lib/projects-data";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

// ─── Types ────────────────────────────────────────────────────────────────────

type ViewMode = "table" | "overview";
type FilterCategory = "All" | "Residential" | "Commercial" | "Cultural" | "Interiors";

interface ProjectEntry {
  slug: string;
  title: string;
  subtitle: string;
  location: string;
  year: string;
  area: string;
  typology: string;
  heroImage: string;
  category: FilterCategory;
}

// ─── Derive flat list from projects-data ─────────────────────────────────────

const typologyToCategory = (typology: string): FilterCategory => {
  if (typology.toLowerCase().includes("residential") || typology.toLowerCase().includes("villa")) return "Residential";
  if (typology.toLowerCase().includes("commercial") || typology.toLowerCase().includes("office") || typology.toLowerCase().includes("campus")) return "Commercial";
  if (typology.toLowerCase().includes("cultural") || typology.toLowerCase().includes("public")) return "Cultural";
  if (typology.toLowerCase().includes("interior")) return "Interiors";
  return "Commercial";
};

const ALL_PROJECTS: ProjectEntry[] = Object.values(PROJECTS_DATA).map((p) => ({
  slug: p.slug,
  title: p.title,
  subtitle: p.subtitle,
  location: p.location,
  year: p.year,
  area: p.area,
  typology: p.typology,
  heroImage: p.heroImage,
  category: typologyToCategory(p.typology),
}));

const CATEGORIES: FilterCategory[] = ["All", "Residential", "Commercial", "Cultural", "Interiors"];

// ─── View mode icons ──────────────────────────────────────────────────────────

const TableIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    <rect x="1" y="1" width="16" height="2.5" rx="1" fill="currentColor" opacity="0.9"/>
    <rect x="1" y="5.5" width="16" height="2" rx="0.5" fill="currentColor" opacity="0.5"/>
    <rect x="1" y="9.5" width="16" height="2" rx="0.5" fill="currentColor" opacity="0.5"/>
    <rect x="1" y="13.5" width="16" height="2" rx="0.5" fill="currentColor" opacity="0.5"/>
  </svg>
);

const OverviewIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    <rect x="1" y="1" width="4.5" height="4.5" rx="0.5" fill="currentColor" opacity="0.9"/>
    <rect x="6.75" y="1" width="4.5" height="4.5" rx="0.5" fill="currentColor" opacity="0.9"/>
    <rect x="12.5" y="1" width="4.5" height="4.5" rx="0.5" fill="currentColor" opacity="0.9"/>
    <rect x="1" y="6.75" width="4.5" height="4.5" rx="0.5" fill="currentColor" opacity="0.9"/>
    <rect x="6.75" y="6.75" width="4.5" height="4.5" rx="0.5" fill="currentColor" opacity="0.9"/>
    <rect x="12.5" y="6.75" width="4.5" height="4.5" rx="0.5" fill="currentColor" opacity="0.9"/>
  </svg>
);

// ─── Table View ───────────────────────────────────────────────────────────────

function TableView({ projects }: { projects: ProjectEntry[] }) {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const previewRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    if (previewRef.current) {
      gsap.to(previewRef.current, {
        x: e.clientX - rect.left + 24,
        y: e.clientY - rect.top - 80,
        duration: 0.15,
        ease: "power2.out",
      });
    }
  }, []);

  useGSAP(
    () => {
      const rows = tableRef.current?.querySelectorAll(".table-row");
      if (!rows?.length) return;

      if (prefersReducedMotion()) {
        gsap.set(rows, { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        rows,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.04,
          duration: 0.5,
          ease: "power3.out",
        }
      );
    },
    { scope: tableRef, dependencies: [projects.length] }
  );

  const hoveredProject = projects.find((p) => p.slug === hoveredSlug);

  return (
    <div
      ref={tableRef}
      className="relative px-6 md:px-10 py-8"
      onMouseMove={handleMouseMove}
    >
      {/* Floating image preview */}
      <div
        ref={previewRef}
        className="pointer-events-none absolute z-30 h-48 w-72 overflow-hidden border border-white/10"
        style={{
          opacity: hoveredSlug ? 1 : 0,
          transition: "opacity 0.2s",
          top: 0,
          left: 0,
        }}
      >
        {hoveredProject && (
          <Image
            src={hoveredProject.heroImage}
            alt={hoveredProject.title}
            fill
            sizes="288px"
            className="object-cover"
          />
        )}
      </div>

      {/* Header row */}
      <div className="grid grid-cols-[2fr_1.5fr_1fr_1fr_0.5fr] gap-4 border-b border-border pb-4 mb-2">
        {["Project Name", "Typology", "Location", "Area", "Year"].map((h) => (
          <span key={h} className="font-condensed text-[10px] font-bold uppercase tracking-[0.4em] text-text-secondary">
            {h}
          </span>
        ))}
      </div>

      {/* Data rows */}
      {projects.map((project, i) => (
        <Link
          key={project.slug}
          href={`/projects/${project.slug}`}
          className={cn(
            "table-row grid grid-cols-[2fr_1.5fr_1fr_1fr_0.5fr] gap-4 items-center border-b border-border py-5 transition-colors duration-200",
            hoveredSlug === project.slug ? "bg-bg-secondary/50" : "hover:bg-bg-secondary/30"
          )}
          onMouseEnter={() => setHoveredSlug(project.slug)}
          onMouseLeave={() => setHoveredSlug(null)}
        >
          {/* Name */}
          <div className="flex items-center gap-4 min-w-0">
            <span className="font-condensed text-[10px] font-bold text-text-tertiary shrink-0">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span
              className={cn(
                "font-display text-xl uppercase leading-none truncate transition-colors",
                hoveredSlug === project.slug ? "text-accent" : "text-text-primary"
              )}
            >
              {project.title}
            </span>
          </div>

          {/* Typology */}
          <span className="font-condensed text-[11px] font-medium uppercase tracking-[0.25em] text-text-primary/70 truncate">
            {project.typology}
          </span>

          {/* Location */}
          <span className="font-condensed text-[11px] font-medium uppercase tracking-[0.25em] text-text-primary/70">
            {project.location}
          </span>

          {/* Area */}
          <span className="font-condensed text-[11px] font-medium uppercase tracking-[0.25em] text-text-primary/60">
            {project.area}
          </span>

          {/* Year */}
          <span className="font-condensed text-[11px] font-medium uppercase tracking-[0.25em] text-text-primary/60">
            {project.year}
          </span>
        </Link>
      ))}

      {/* Total */}
      <div className="mt-6 flex items-center justify-between">
        <span className="font-condensed text-[10px] uppercase tracking-[0.4em] text-text-tertiary">
          {projects.length} projects
        </span>
        <div className="h-px w-24 bg-accent/30" />
      </div>
    </div>
  );
}

// ─── Overview View (all projects on one screen, no scroll on md+) ────────────

function OverviewView({ projects, availableHeight }: { projects: ProjectEntry[]; availableHeight: number | null }) {
  const gridRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const cards = gridRef.current?.querySelectorAll(".overview-card");
      if (!cards?.length) return;

      if (prefersReducedMotion()) {
        gsap.set(cards, { opacity: 1, scale: 1 });
        return;
      }

      gsap.fromTo(
        cards,
        { opacity: 0, scale: 0.96 },
        { opacity: 1, scale: 1, stagger: 0.05, duration: 0.6, ease: "power3.out" }
      );
    },
    { scope: gridRef, dependencies: [projects.length] }
  );

  return (
    <div
      ref={gridRef}
      style={{ "--overview-h": availableHeight ? `${availableHeight}px` : "auto" } as React.CSSProperties}
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 px-6 py-4 md:px-10 md:h-[var(--overview-h)] md:overflow-hidden"
    >
      {projects.map((project) => (
        <Link
          key={project.slug}
          href={`/projects/${project.slug}`}
          className="overview-card group relative block min-h-[220px] overflow-hidden border border-border bg-bg-secondary md:min-h-0"
        >
          <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-105">
            <Image
              src={project.heroImage}
              alt={project.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-bg-primary/85 via-bg-primary/10 to-transparent" />
          <div className="absolute inset-0 bg-bg-primary/0 group-hover:bg-bg-primary/25 transition-colors duration-500" />

          <div className="absolute bottom-0 left-0 right-0 p-4">
            <p className="mb-1 font-condensed text-[9px] font-bold uppercase tracking-[0.35em] text-accent">
              {project.year}
            </p>
            <h3 className="font-display text-lg uppercase leading-tight text-text-primary md:text-xl">
              {project.title}
            </h3>
            <p className="mt-0.5 font-condensed text-[9px] uppercase tracking-[0.25em] text-text-secondary">
              {project.typology} · {project.location}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ProjectsListPage() {
  const [view, setView] = useState<ViewMode>("overview");
  const [activeCategory, setActiveCategory] = useState<FilterCategory>("All");
  const [availableHeight, setAvailableHeight] = useState<number | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  const filtered = ALL_PROJECTS.filter(
    (p) => activeCategory === "All" || p.category === activeCategory
  );

  // Measure the sticky header so Overview can fill exactly the remaining viewport
  useEffect(() => {
    const recompute = () => {
      if (headerRef.current) {
        setAvailableHeight(window.innerHeight - headerRef.current.offsetHeight);
      }
    };
    recompute();
    window.addEventListener("resize", recompute);
    const ro = new ResizeObserver(recompute);
    if (headerRef.current) ro.observe(headerRef.current);
    return () => {
      window.removeEventListener("resize", recompute);
      ro.disconnect();
    };
  }, []);

  // Header entrance
  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        gsap.set(".header-el", { opacity: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        ".header-el",
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, stagger: 0.1, duration: 0.7, ease: "power3.out", delay: 0.3 }
      );
    },
    { scope: pageRef }
  );

  return (
    <div ref={pageRef} className="min-h-screen w-full bg-bg-primary text-text-primary">
      {/* ── Page Header ──────────────────────────────────────────────────── */}
      <div ref={headerRef} className="sticky top-0 z-30 flex flex-col gap-0 bg-bg-primary/95 backdrop-blur-md border-b border-border">
        {/* Title row */}
        <div className="flex items-end justify-between px-6 pt-24 pb-5 md:px-10">
          <div className="header-el">
            <p className="font-condensed text-[10px] font-bold uppercase tracking-[0.5em] text-accent mb-2">
              — Selected Works
            </p>
            <h1 className="font-display text-4xl uppercase leading-none text-text-primary md:text-5xl">
              Projects
            </h1>
          </div>

          {/* View mode toggles */}
          <div className="header-el flex items-center gap-1 border border-border p-1">
            {(["overview", "table"] as ViewMode[]).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={cn(
                  "p-2.5 transition-all duration-200",
                  view === v ? "bg-accent text-white" : "text-text-tertiary hover:text-text-primary"
                )}
                aria-label={`${v} view`}
              >
                {v === "table" && <TableIcon />}
                {v === "overview" && <OverviewIcon />}
              </button>
            ))}
          </div>
        </div>

        {/* Filter tabs */}
        <div className="header-el flex items-center gap-1 overflow-x-auto px-6 pb-5 md:px-10 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "shrink-0 px-4 py-1.5 font-condensed text-[10px] font-bold uppercase tracking-[0.3em] transition-all duration-200",
                activeCategory === cat
                  ? "bg-accent text-white"
                  : "border border-border text-text-secondary hover:text-text-primary hover:border-accent/40"
              )}
            >
              {cat}
              {activeCategory === cat && (
                <span className="ml-2 text-white/70">
                  {String(filtered.length).padStart(2, "0")}
                </span>
              )}
            </button>
          ))}

          <div className="ml-auto shrink-0 font-condensed text-[10px] uppercase tracking-[0.4em] text-text-tertiary">
            {String(filtered.length).padStart(2, "0")} / {String(ALL_PROJECTS.length).padStart(2, "0")}
          </div>
        </div>
      </div>

      {/* ── Views ──────────────────────────────────────────────────────── */}
      <div className="min-h-screen">
        {view === "table"    && <TableView    projects={filtered} />}
        {view === "overview" && <OverviewView projects={filtered} availableHeight={availableHeight} />}
      </div>
    </div>
  );
}
