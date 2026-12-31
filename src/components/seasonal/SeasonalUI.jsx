import PropTypes from "prop-types";
import { getActiveSeason } from "../../config/season";
import Snowfall from "../christmas/Snowfall";
import {
  FestiveLogoMark,
  NavbarFairyLights,
  SnowCap,
} from "../christmas/HolidayAccents";
import NewYearFireworks from "../newyear/NewYearFireworks";
import {
  NavbarGoldShimmer,
  NewYearCountdownPill,
  NewYearEdgeGlow,
  NewYearLogoMark,
} from "../newyear/NewYearAccents";

/** Global seasonal canvas effect (Snowfall in Dec 1-27, Fireworks in Dec 28-Jan 7, none otherwise) */
export function SeasonalEffects() {
  const season = getActiveSeason();
  if (season === "christmas") return <Snowfall />;
  if (season === "newyear") return <NewYearFireworks />;
  return null;
}

/** Brand logo mark adapted to the active season */
export function SeasonalLogoMark({ size = 26, className = "" }) {
  const season = getActiveSeason();
  if (season === "christmas") {
    return <FestiveLogoMark size={size} className={className} />;
  }
  if (season === "newyear") {
    return <NewYearLogoMark size={size} className={className} />;
  }
  return (
    <img
      src="/mikedev-mark.svg"
      alt=""
      width={size}
      height={size}
      className={`block shrink-0 rounded-md ${className}`.trim()}
    />
  );
}

SeasonalLogoMark.propTypes = {
  size: PropTypes.number,
  className: PropTypes.string,
};

/** Decorative accents on the floating scrolled navbar pill */
export function SeasonalNavbarDecor() {
  const season = getActiveSeason();
  if (season === "christmas") {
    return (
      <>
        <SnowCap variant="navbar" />
        <NavbarFairyLights />
      </>
    );
  }
  if (season === "newyear") {
    return <NavbarGoldShimmer />;
  }
  return null;
}

/** Top-edge accent for hero CTAs, glass pills, and the Now Playing card */
export function SeasonalSurfaceCap({ variant = "cta" }) {
  const season = getActiveSeason();
  if (season === "christmas") {
    return <SnowCap variant={variant} />;
  }
  if (season === "newyear" && (variant === "card" || variant === "cta")) {
    return <NewYearEdgeGlow />;
  }
  return null;
}

SeasonalSurfaceCap.propTypes = {
  variant: PropTypes.oneOf(["navbar", "card", "cta", "pill"]),
};

/** Hero eyebrow badge (shows live countdown / Happy 2027 during New Year season) */
export function SeasonalHeroEyebrow() {
  const season = getActiveSeason();
  if (season === "newyear") {
    return <NewYearCountdownPill />;
  }
  return (
    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/25 px-3.5 py-1 text-xs font-normal tracking-wide text-white/85 backdrop-blur-md">
      <span className="h-1.5 w-1.5 rounded-full bg-[#9fa3fc] shadow-[0_0_10px_rgba(159,163,252,0.9)]" />
      <span>Mike, Software Engineer</span>
    </div>
  );
}
