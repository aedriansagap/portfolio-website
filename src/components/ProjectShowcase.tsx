"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  ARCHIVE_REPOS,
  FEATURED_PROJECTS,
  PROFILE,
  type ProjectCategory,
  type ProjectItem,
  type ProjectScreenshot,
} from "@/data/portfolio";
import {
  ArrowUpRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  GitHubIcon,
  LayersIcon,
  StarIcon,
} from "./Icons";
import "./ProjectShowcase.css";

const CATEGORIES: ProjectCategory[] = [
  "All",
  "AI & ML",
  "Full-Stack & Web",
  "Mobile & Tools",
];

export default function ProjectShowcase() {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>("All");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  const counts = useMemo(() => {
    const map: Record<ProjectCategory, number> = {
      All: FEATURED_PROJECTS.length,
      "AI & ML": 0,
      "Full-Stack & Web": 0,
      "Mobile & Tools": 0,
    };
    for (const project of FEATURED_PROJECTS) {
      map[project.category] += 1;
    }
    return map;
  }, []);

  const visibleProjects = useMemo(() => {
    if (activeCategory === "All") return FEATURED_PROJECTS;
    return FEATURED_PROJECTS.filter((project) => project.category === activeCategory);
  }, [activeCategory]);

  const modalSlides = useMemo<ProjectScreenshot[]>(() => {
    if (!selectedProject) return [];
    if (selectedProject.screenshots && selectedProject.screenshots.length > 0) {
      return selectedProject.screenshots;
    }
    return [
      {
        src: selectedProject.image,
        alt: selectedProject.imageAlt,
        caption: selectedProject.tagline,
        viewport: "desktop",
      },
    ];
  }, [selectedProject]);

  const openProjectModal = useCallback((project: ProjectItem) => {
    setSelectedProject(project);
    setActiveSlideIndex(0);
  }, []);

  const stepSlide = useCallback(
    (delta: number) => {
      if (modalSlides.length <= 1) return;
      setActiveSlideIndex((prev) => (prev + delta + modalSlides.length) % modalSlides.length);
    },
    [modalSlides.length],
  );

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedProject(null);
      } else if (event.key === "ArrowRight") {
        stepSlide(1);
      } else if (event.key === "ArrowLeft") {
        stepSlide(-1);
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedProject, stepSlide]);

  const activeSlide = modalSlides[activeSlideIndex] ?? modalSlides[0];
  const modalHasScreenshots = Boolean(selectedProject?.screenshots?.length);

  return (
    <section id="projects" className="projects-section">
      <div className="section-header">
        <div className="section-header-left">
          <span className="eyebrow">01 / Selected GitHub Work</span>
          <h2 className="section-title">Major Projects</h2>
          <p className="section-subtitle">
            Curated directly from my GitHub repositories—featuring live application captures,
            autonomous AI agents, developer tooling, cross-platform mobile apps, and real-time arenas.
          </p>
        </div>

        <div className="filter-bar" role="tablist" aria-label="Filter projects by category">
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                id={`filter-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`filter-tab ${isActive ? "is-active" : ""}`}
                onClick={() => setActiveCategory(category)}
              >
                <span>{category}</span>
                <span className="filter-count">{counts[category]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="projects-grid">
        {visibleProjects.map((project, index) => {
          const isWide = activeCategory === "All" && project.featured;
          const primaryScreen = project.screenshots?.[0];
          const hasScreenshots = Boolean(project.screenshots?.length);
          const screenCount = project.screenshots?.length ?? 0;
          const cardSrc = primaryScreen?.src ?? project.image;
          const cardAlt = primaryScreen?.alt ?? project.imageAlt;

          return (
            <article
              key={project.id}
              className={`project-card ${isWide ? "project-card-wide" : ""}`}
            >
              <button
                type="button"
                className="project-media-trigger"
                onClick={() => openProjectModal(project)}
                aria-label={
                  hasScreenshots
                    ? `Inspect ${screenCount} screenshots and architecture for ${project.title}`
                    : `Inspect technical breakdown for ${project.title}`
                }
              >
                <div className={`project-media ${hasScreenshots ? "has-screenshot" : ""}`}>
                  {isWide && hasScreenshots ? (
                    <div className="project-screen-frame">
                      <Image
                        src={cardSrc}
                        alt={cardAlt}
                        fill
                        sizes="(max-width: 960px) 100vw, 620px"
                        priority={index < 2}
                        className="project-img project-img-screen"
                      />
                    </div>
                  ) : (
                    <Image
                      src={cardSrc}
                      alt={cardAlt}
                      fill
                      sizes={
                        isWide
                          ? "(max-width: 960px) 100vw, 620px"
                          : "(max-width: 768px) 100vw, 560px"
                      }
                      priority={index < 2}
                      className={`project-img ${hasScreenshots ? "project-img-screen" : ""}`}
                    />
                  )}
                  {hasScreenshots && (
                    <span className="media-screen-badge">
                      <LayersIcon size={12} />
                      {screenCount} {screenCount === 1 ? "Screen" : "Screens"}
                    </span>
                  )}
                  <span className="media-inspect-cue">
                    {hasScreenshots ? "Inspect gallery" : "Read breakdown"}
                  </span>
                </div>
              </button>

              <div className="project-body">
                <div className="project-meta">
                  <span className="project-category">{project.category}</span>
                  <span className="meta-sep" aria-hidden="true">·</span>
                  <span className="project-lang">{project.language}</span>
                  {project.liveUrl && (
                    <>
                      <span className="meta-sep" aria-hidden="true">·</span>
                      <span className="meta-live">Live</span>
                    </>
                  )}
                  {!project.liveUrl && project.releasesUrl && (
                    <>
                      <span className="meta-sep" aria-hidden="true">·</span>
                      <span className="meta-live">APK Release</span>
                    </>
                  )}
                  {project.stars ? (
                    <span className="meta-stars" title={`${project.stars} GitHub star`}>
                      <StarIcon size={12} />
                      {project.stars}
                    </span>
                  ) : null}
                </div>

                <h3 className="project-title">
                  <button
                    type="button"
                    className="project-title-btn"
                    onClick={() => openProjectModal(project)}
                  >
                    {project.title}
                  </button>
                </h3>
                <p className="project-tagline">{project.tagline}</p>
                <p className="project-description">{project.description}</p>

                <ul className="project-stack" aria-label="Technologies used">
                  {project.techStack.slice(0, isWide ? 6 : 5).map((tech) => (
                    <li key={tech} className="tech-tag">
                      {tech}
                    </li>
                  ))}
                </ul>

                <div className="project-actions">
                  {project.liveUrl && (
                    <a
                      id={`live-${project.id}`}
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-link project-link-primary"
                    >
                      Live Demo
                      <ArrowUpRightIcon size={14} />
                    </a>
                  )}
                  {!project.liveUrl && project.releasesUrl && (
                    <a
                      id={`releases-${project.id}`}
                      href={project.releasesUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-link project-link-primary"
                    >
                      APK Releases
                      <ArrowUpRightIcon size={14} />
                    </a>
                  )}
                  <a
                    id={`repo-${project.id}`}
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-link"
                  >
                    <GitHubIcon size={15} />
                    Source
                    <ArrowUpRightIcon size={13} />
                  </a>
                  <button
                    id={`details-${project.id}`}
                    type="button"
                    className="project-link project-link-muted"
                    onClick={() => openProjectModal(project)}
                  >
                    {hasScreenshots ? "Screens & Arch →" : "Architecture →"}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Compact Archive Index for Additional Notable GitHub Repositories */}
      <div className="archive-block">
        <div className="archive-header">
          <div>
            <span className="eyebrow">Also on GitHub</span>
            <h3 className="archive-title">Additional Repositories &amp; Experiments</h3>
          </div>
          <a
            id="view-all-github-repos"
            href={`${PROFILE.github}?tab=repositories`}
            target="_blank"
            rel="noopener noreferrer"
            className="archive-all-link"
          >
            View all {PROFILE.publicReposCount} repositories
            <ArrowUpRightIcon size={15} />
          </a>
        </div>

        <ul className="archive-list">
          {ARCHIVE_REPOS.map((repo) => (
            <li key={repo.name} className="archive-row">
              <a
                href={repo.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="archive-row-link"
              >
                <span className="archive-name">
                  {repo.name}
                  {repo.pinned && <span className="archive-pin">Pinned</span>}
                </span>
                <span className="archive-summary">{repo.summary}</span>
                <span className="archive-lang">{repo.language}</span>
                <span className="archive-arrow" aria-hidden="true">
                  <ArrowUpRightIcon size={15} />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Technical Breakdown & Interactive Screenshot Gallery Modal */}
      {selectedProject && activeSlide && (
        <div
          className="project-modal-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedProject(null);
          }}
        >
          <div
            className="project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-project-title"
          >
            <div className="modal-top-bar">
              <div className="project-meta">
                <span className="project-category">{selectedProject.category}</span>
                <span className="meta-sep" aria-hidden="true">·</span>
                <span className="project-lang">{selectedProject.year}</span>
                <span className="meta-sep" aria-hidden="true">·</span>
                <span className="project-lang">{selectedProject.slug}</span>
              </div>
              <button
                id="close-project-modal"
                type="button"
                className="icon-btn"
                aria-label="Close project details"
                onClick={() => setSelectedProject(null)}
              >
                <CloseIcon size={18} />
              </button>
            </div>

            <div className="modal-scroll">
              <div className="modal-gallery">
                <div
                  className={`modal-media ${
                    activeSlide.viewport === "mobile" ? "is-mobile-stage" : ""
                  }`}
                >
                  {activeSlide.viewport === "mobile" ? (
                    <div className="modal-phone-frame">
                      <Image
                        src={activeSlide.src}
                        alt={activeSlide.alt}
                        fill
                        sizes="260px"
                        className="modal-phone-img"
                      />
                    </div>
                  ) : (
                    <Image
                      src={activeSlide.src}
                      alt={activeSlide.alt}
                      fill
                      sizes="(max-width: 820px) 100vw, 800px"
                      className={modalHasScreenshots ? "modal-stage-img" : "project-img"}
                    />
                  )}

                  {modalSlides.length > 1 && (
                    <>
                      <span className="modal-slide-counter" aria-live="polite">
                        {activeSlideIndex + 1} / {modalSlides.length}
                      </span>
                      <button
                        id="modal-prev-slide"
                        type="button"
                        className="modal-nav-btn modal-nav-prev"
                        aria-label="Previous screenshot"
                        onClick={() => stepSlide(-1)}
                      >
                        <ChevronLeftIcon size={18} />
                      </button>
                      <button
                        id="modal-next-slide"
                        type="button"
                        className="modal-nav-btn modal-nav-next"
                        aria-label="Next screenshot"
                        onClick={() => stepSlide(1)}
                      >
                        <ChevronRightIcon size={18} />
                      </button>
                    </>
                  )}
                </div>

                {modalHasScreenshots && (
                  <div className="modal-caption-bar">
                    <p className="modal-caption-text">{activeSlide.caption}</p>
                    {modalSlides.length > 1 && (
                      <span className="modal-key-hint" aria-hidden="true">
                        ← / →
                      </span>
                    )}
                  </div>
                )}

                {modalSlides.length > 1 && (
                  <div className="modal-thumbs" role="tablist" aria-label="Application screenshots">
                    {modalSlides.map((slide, idx) => {
                      const isCurrent = idx === activeSlideIndex;
                      return (
                        <button
                          key={slide.src}
                          id={`modal-thumb-${idx}`}
                          type="button"
                          role="tab"
                          aria-selected={isCurrent}
                          aria-label={`View screenshot ${idx + 1}: ${slide.caption}`}
                          className={`modal-thumb ${isCurrent ? "is-active" : ""}`}
                          onClick={() => setActiveSlideIndex(idx)}
                        >
                          <Image
                            src={slide.src}
                            alt=""
                            fill
                            sizes="130px"
                            className={`modal-thumb-img ${
                              slide.viewport === "mobile" ? "is-mobile" : ""
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="modal-content">
                <h3 id="modal-project-title" className="modal-title">
                  {selectedProject.title}
                </h3>
                <p className="modal-tagline">{selectedProject.tagline}</p>
                <p className="modal-description">{selectedProject.description}</p>

                <div className="modal-section">
                  <h4 className="modal-heading">Key Engineering Highlights</h4>
                  <ul className="modal-highlights">
                    {selectedProject.highlights.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>

                <div className="modal-section">
                  <h4 className="modal-heading">System Architecture</h4>
                  <p className="modal-arch">{selectedProject.architectureNote}</p>
                </div>

                <div className="modal-section">
                  <h4 className="modal-heading">Stack</h4>
                  <ul className="project-stack">
                    {selectedProject.techStack.map((tech) => (
                      <li key={tech} className="tech-tag">
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              {selectedProject.liveUrl && (
                <a
                  href={selectedProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  Open Live Demo
                  <ArrowUpRightIcon size={16} />
                </a>
              )}
              {!selectedProject.liveUrl && selectedProject.releasesUrl && (
                <a
                  href={selectedProject.releasesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  Download Android APK
                  <ArrowUpRightIcon size={16} />
                </a>
              )}
              <a
                href={selectedProject.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                <GitHubIcon size={16} />
                Inspect Repository
                <ArrowUpRightIcon size={15} />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
