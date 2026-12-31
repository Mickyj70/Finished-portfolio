import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { getTargetNewYear } from "../../config/season";
import { ClockIcon, SparklesIcon } from "../icons/Icons";

/** Mike Dev mark with a crisp champagne-gold '27 (dynamic target year) corner badge */
export function NewYearLogoMark({ size = 26, className = "" }) {
  const shortYear = String(getTargetNewYear()).slice(-2);

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src="/mikedev-mark.svg"
        alt=""
        width={size}
        height={size}
        className="block rounded-md ring-1 ring-amber-200/25"
      />
      <span
        aria-hidden="true"
        className="ny-badge-glint pointer-events-none absolute -right-2.5 -top-2 inline-flex h-[16px] items-center justify-center rounded-full border border-amber-100/60 bg-gradient-to-br from-[#fef3c7] via-[#f6d992] to-[#d97706] px-1 font-outfit text-[9px] font-semibold leading-none tracking-tight text-neutral-950 shadow-[0_2px_10px_rgba(245,158,11,0.5)]"
      >
        {shortYear}
      </span>
    </span>
  );
}

NewYearLogoMark.propTypes = {
  size: PropTypes.number,
  className: PropTypes.string,
};

/** Sleek champagne-gold hairline shimmer sweep along the floating navbar pill */
export function NavbarGoldShimmer() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 -top-[1px] z-20 h-[1.5px] overflow-hidden rounded-full"
      >
        <div className="ny-shimmer-line h-full w-full" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 -bottom-[1px] z-20 h-px bg-gradient-to-r from-transparent via-amber-200/35 to-transparent"
      />
    </>
  );
}

/** Subtle champagne edge glint on hero CTAs and Now Playing card */
export function NewYearEdgeGlow() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-4 -top-[1px] z-20 h-[1.5px] overflow-hidden rounded-full"
    >
      <div className="ny-shimmer-line h-full w-full opacity-80" />
    </div>
  );
}

function formatRemaining(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (n) => String(n).padStart(2, "0");

  if (days > 0) return `${days}d ${pad(hours)}h ${pad(minutes)}m`;
  return `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
}

/** Live countdown to midnight -> automatically triggers celebratory fireworks & flips to Happy 2027 */
export function NewYearCountdownPill() {
  const targetYear = getTargetNewYear();
  const targetMs = new Date(targetYear, 0, 1, 0, 0, 0).getTime();
  const [now, setNow] = useState(() => Date.now());
  const celebratedRef = useRef(false);

  const remaining = targetMs - now;
  const isNewYearYet = remaining <= 0;

  useEffect(() => {
    const id = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (targetMs - current <= 0 && !celebratedRef.current) {
        celebratedRef.current = true;
        window.dispatchEvent(new Event("ny-celebrate"));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [targetMs]);

  function handleCelebrateClick() {
    window.dispatchEvent(new Event("ny-celebrate"));
  }

  return (
    <button
      type="button"
      onClick={handleCelebrateClick}
      title="Click to launch a celebratory firework volley"
      className="group relative mb-5 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-amber-200/25 bg-black/30 px-3.5 py-1.5 text-xs font-normal tracking-wide text-white/90 backdrop-blur-md transition hover:border-amber-200/50 hover:bg-black/45"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.95)]" />
      <span>Mike, Software Engineer</span>
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/30 bg-amber-200/10 px-2 py-0.5 font-outfit text-[11px] font-medium text-amber-200">
        {isNewYearYet ? (
          <>
            <SparklesIcon className="h-3 w-3" />
            <span>Happy {targetYear}</span>
          </>
        ) : (
          <>
            <ClockIcon className="h-3 w-3" />
            <span className="tabular-nums">
              {targetYear} in {formatRemaining(remaining)}
            </span>
          </>
        )}
      </span>
    </button>
  );
}
