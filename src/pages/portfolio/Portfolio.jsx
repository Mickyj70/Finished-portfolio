import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import PropTypes from "prop-types";
import { data } from "../../components/project-data/data";
import {
  ArrowUpRightIcon,
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  GithubIcon,
  GridIcon,
  LayersIcon,
} from "../../components/icons/Icons";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

function useResponsivePageSize() {
  const [pageSize, setPageSize] = useState(() =>
    typeof window !== "undefined" && window.innerWidth < 768 ? 2 : 4,
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = (e) => setPageSize(e.matches ? 2 : 4);
    update(mq);
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return pageSize;
}

const slideVariants = {
  enter: (direction) => ({
    opacity: 0,
    x: direction >= 0 ? 28 : -28,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction) => ({
    opacity: 0,
    x: direction >= 0 ? -28 : 28,
  }),
};

export const Works = () => {
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const touchStartX = useRef(null);
  const touchStartY = useRef(null);

  const pageSize = useResponsivePageSize();

  const categories = [
    "all",
    ...new Set(data.map((item) => item.type.toLowerCase())),
  ];

  const filteredProjects =
    filter === "all"
      ? data
      : data.filter((project) => project.type.toLowerCase() === filter);

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);

  const visibleProjects = showAll
    ? filteredProjects
    : filteredProjects.slice(
        safePage * pageSize,
        safePage * pageSize + pageSize,
      );

  const rangeStart = filteredProjects.length === 0 ? 0 : safePage * pageSize + 1;
  const rangeEnd = Math.min(
    filteredProjects.length,
    safePage * pageSize + visibleProjects.length,
  );

  function handleFilterChange(category) {
    setFilter(category);
    setDirection(1);
    setPage(0);
  }

  function goToPage(nextPage) {
    if (nextPage < 0 || nextPage >= totalPages || nextPage === safePage) return;
    setDirection(nextPage > safePage ? 1 : -1);
    setPage(nextPage);
  }

  function handleTouchStart(e) {
    if (showAll || totalPages <= 1) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  }

  function handleTouchEnd(e) {
    if (
      showAll ||
      totalPages <= 1 ||
      touchStartX.current === null ||
      touchStartY.current === null
    ) {
      return;
    }
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0 && safePage < totalPages - 1) goToPage(safePage + 1);
      if (dx > 0 && safePage > 0) goToPage(safePage - 1);
    }
  }

  return (
    <section id="works" className="section-container">
      <div className="mx-auto max-w-5xl">
        {/* Editorial Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
          className="mb-8 flex flex-col justify-between gap-4 border-b border-white/10 pb-7 sm:flex-row sm:items-end"
        >
          <div>
            <span className="twilight-eyebrow">02 / Selected Work</span>
            <h2 className="section-title mt-3">Projects &amp; open source</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-outfit text-xs text-neutral-400">
              <CalendarIcon className="h-3.5 w-3.5 text-[#9fa3fc]" />
              <span>2021–2026</span>
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-outfit text-xs text-neutral-300">
              {filteredProjects.length} shipped
            </span>
          </div>
        </motion.div>

        {/* Filter Pills + Carousel / All Toggle */}
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const isActive = filter === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleFilterChange(category)}
                  className={`rounded-full border px-3.5 py-1.5 font-outfit text-xs font-medium tracking-wide transition-all sm:px-4 sm:text-sm ${
                    isActive
                      ? "border-white bg-white text-neutral-950 shadow-[0_6px_20px_rgba(255,255,255,0.16)]"
                      : "border-white/10 bg-white/[0.03] text-neutral-400 hover:border-white/25 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </button>
              );
            })}
          </div>

          {filteredProjects.length > pageSize && (
            <button
              type="button"
              onClick={() => {
                setShowAll((prev) => !prev);
                setPage(0);
              }}
              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 font-outfit text-xs font-medium text-neutral-300 transition hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
            >
              {showAll ? (
                <>
                  <LayersIcon className="h-3.5 w-3.5 text-[#9fa3fc]" />
                  <span>Compact carousel</span>
                </>
              ) : (
                <>
                  <GridIcon className="h-3.5 w-3.5 text-[#9fa3fc]" />
                  <span>Show all ({filteredProjects.length})</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Paginated Swipe Carousel / Full Grid */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative"
        >
          {showAll ? (
            <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
              {visibleProjects.map((project) => (
                <WorkCard key={project.id} work={project} />
              ))}
            </div>
          ) : (
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.div
                key={`${filter}-${safePage}-${pageSize}`}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2"
              >
                {visibleProjects.map((project) => (
                  <WorkCard key={project.id} work={project} />
                ))}
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Pagination / Carousel Controls */}
        {!showAll && totalPages > 1 && (
          <div className="mt-7 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row">
            <p className="text-xs text-neutral-500">
              Showing{" "}
              <span className="font-medium text-neutral-300">
                {rangeStart}–{rangeEnd}
              </span>{" "}
              of{" "}
              <span className="font-medium text-neutral-300">
                {filteredProjects.length}
              </span>{" "}
              projects
              <span className="ml-1.5 text-neutral-600 sm:hidden">
                (swipe to browse)
              </span>
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goToPage(safePage - 1)}
                disabled={safePage === 0}
                aria-label="Previous projects page"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-neutral-200 transition hover:border-white/25 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeftIcon className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-1.5">
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const active = idx === safePage;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => goToPage(idx)}
                      aria-label={`Go to page ${idx + 1}`}
                      aria-current={active ? "page" : undefined}
                      className={`grid h-8 min-w-[32px] place-items-center rounded-full px-2 font-outfit text-xs font-medium transition-all ${
                        active
                          ? "bg-white text-neutral-950 shadow-[0_4px_16px_rgba(255,255,255,0.2)]"
                          : "border border-white/10 bg-white/[0.03] text-neutral-400 hover:border-white/25 hover:text-white"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => goToPage(safePage + 1)}
                disabled={safePage === totalPages - 1}
                aria-label="Next projects page"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-neutral-200 transition hover:border-white/25 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronRightIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

const WorkCard = ({ work }) => {
  const projectUrl = work.path || work.github;
  const urlHost = (() => {
    try {
      return new URL(projectUrl).host.replace(/^www\./, "");
    } catch {
      return projectUrl;
    }
  })();

  const stackTags = work.programs
    ? work.programs
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
  const visibleTags = stackTags.slice(0, 3);
  const extraCount = stackTags.length - visibleTags.length;

  return (
    <article className="twilight-card twilight-card-hover group flex flex-col justify-between p-5 sm:p-6">
      {/* Subtle twilight hover sheen */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(420px circle at 15% 0%, rgba(159,163,252,0.09), transparent 65%)",
        }}
        aria-hidden="true"
      />

      <div className="relative">
        {/* Top Meta Row */}
        <div className="mb-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {work.type && (
              <span className="rounded-full border border-[#9fa3fc]/25 bg-[#9fa3fc]/10 px-2.5 py-0.5 font-outfit text-[11px] font-medium text-[#c8cbff]">
                {work.type}
              </span>
            )}
            {work.year && (
              <span className="text-xs text-neutral-500">{work.year}</span>
            )}
          </div>

          <a
            href={projectUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${work.title}`}
            className="grid h-8 w-8 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-neutral-300 transition-all duration-300 group-hover:border-white group-hover:bg-white group-hover:text-neutral-950"
          >
            <ArrowUpRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>

        {/* Title & Host */}
        <a
          href={projectUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block"
        >
          <h3 className="font-outfit text-xl font-normal tracking-tight text-white transition-colors group-hover:text-[#d5d7ff]">
            {work.title}
          </h3>
          <p className="mt-0.5 text-xs text-neutral-500">{urlHost}</p>
        </a>

        {/* Description */}
        {work.desc && (
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-neutral-400">
            {work.desc}
          </p>
        )}
      </div>

      {/* Bottom Stack Tags & Actions */}
      <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
        <div className="flex flex-wrap gap-1.5">
          {visibleTags.length > 0 ? (
            <>
              {visibleTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] text-neutral-400"
                >
                  {tag}
                </span>
              ))}
              {extraCount > 0 && (
                <span className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] text-neutral-500">
                  +{extraCount}
                </span>
              )}
            </>
          ) : (
            <a
              href={projectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-300 transition-colors hover:text-white"
            >
              <span>{work.path ? "Visit live" : "View repository"}</span>
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        {work.github && work.github !== projectUrl && (
          <a
            href={work.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-neutral-300 transition hover:border-white/25 hover:bg-white/10 hover:text-white"
          >
            <GithubIcon className="h-3.5 w-3.5" />
            <span>Code</span>
          </a>
        )}
      </div>
    </article>
  );
};

WorkCard.propTypes = {
  work: PropTypes.shape({
    id: PropTypes.number.isRequired,
    img: PropTypes.string,
    title: PropTypes.string.isRequired,
    type: PropTypes.string,
    path: PropTypes.string,
    programs: PropTypes.string,
    desc: PropTypes.string,
    year: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    github: PropTypes.string,
  }).isRequired,
};

export default Works;
