import PropTypes from "prop-types";

/** Mike Dev mark wearing a tilted Santa hat */
export function FestiveLogoMark({ size = 26, className = "" }) {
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
        className="block rounded-md"
      />
      <img
        src="/santa-hat.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -right-2 -top-2.5 h-[22px] w-[26px] rotate-[16deg] drop-shadow-[0_2px_4px_rgba(0,0,0,0.55)]"
      />
    </span>
  );
}

FestiveLogoMark.propTypes = {
  size: PropTypes.number,
  className: PropTypes.string,
};

const SNOW_PRESETS = {
  navbar: {
    inset: "inset-x-2 -top-[4px]",
    mounds: [
      { left: "2%", width: "14%", height: 6.5 },
      { left: "14%", width: "16%", height: 8.5 },
      { left: "28%", width: "13%", height: 6 },
      { left: "39%", width: "17%", height: 8 },
      { left: "54%", width: "13%", height: 6 },
      { left: "65%", width: "16%", height: 8.5 },
      { left: "79%", width: "17%", height: 6.5 },
    ],
    drips: [
      { left: "6%", width: 10, height: 6 },
      { left: "26%", width: 8, height: 5 },
      { left: "62%", width: 11, height: 6.5 },
      { left: "87%", width: 9, height: 5.5 },
    ],
  },
  card: {
    inset: "inset-x-2.5 -top-[5px]",
    mounds: [
      { left: "1%", width: "12%", height: 7 },
      { left: "11%", width: "15%", height: 9 },
      { left: "24%", width: "13%", height: 6.5 },
      { left: "35%", width: "17%", height: 8.5 },
      { left: "50%", width: "12%", height: 6 },
      { left: "60%", width: "16%", height: 9 },
      { left: "74%", width: "13%", height: 7 },
      { left: "85%", width: "13%", height: 6.5 },
    ],
    drips: [
      { left: "4%", width: 13, height: 7.5 },
      { left: "19%", width: 9, height: 5.5 },
      { left: "43%", width: 12, height: 7 },
      { left: "68%", width: 10, height: 6 },
      { left: "90%", width: 12, height: 7.5 },
    ],
  },
  cta: {
    inset: "inset-x-2 -top-[4px]",
    mounds: [
      { left: "8%", width: "28%", height: 5.5 },
      { left: "33%", width: "32%", height: 6.5 },
      { left: "62%", width: "28%", height: 5 },
    ],
    drips: [
      { left: "14%", width: 8, height: 4.5 },
      { left: "74%", width: 7, height: 4 },
    ],
  },
  pill: {
    inset: "inset-x-1.5 -top-[3px]",
    mounds: [
      { left: "10%", width: "32%", height: 4.5 },
      { left: "44%", width: "38%", height: 5 },
    ],
    drips: [{ left: "22%", width: 6, height: 3.5 }],
  },
};

/** Organic pillowy snowdrift with subtle spilling snow edges along top borders */
export function SnowCap({ variant = "navbar" }) {
  const preset = SNOW_PRESETS[variant] || SNOW_PRESETS.navbar;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute ${preset.inset} z-20 h-4 overflow-visible`}
    >
      {/* Continuous soft frosted base rim */}
      <div className="absolute inset-x-0.5 top-[2px] h-[4px] rounded-full bg-gradient-to-b from-white via-white/95 to-sky-100/80 shadow-[0_1px_7px_rgba(255,255,255,0.45)]" />

      {/* Pillowy organic snow mounds rising above the rim */}
      {preset.mounds.map((m, i) => (
        <span
          key={`m-${i}`}
          className="absolute rounded-full bg-gradient-to-b from-white via-[#f8fafc] to-[#e2e8f0]"
          style={{
            left: m.left,
            width: m.width,
            height: `${m.height}px`,
            top: `${4.5 - m.height * 0.72}px`,
            boxShadow: "0 1px 4px rgba(186, 230, 253, 0.35)",
          }}
        />
      ))}

      {/* Soft snow tongues gently spilling over the front edge */}
      {preset.drips.map((d, i) => (
        <span
          key={`d-${i}`}
          className="absolute rounded-b-full rounded-t-sm bg-gradient-to-b from-white via-[#f1f5f9] to-[#cbd5e1]/90"
          style={{
            left: d.left,
            width: `${d.width}px`,
            height: `${d.height}px`,
            top: "3.5px",
            boxShadow: "0 2px 4px rgba(0, 0, 0, 0.25)",
          }}
        />
      ))}
    </div>
  );
}

SnowCap.propTypes = {
  variant: PropTypes.oneOf(["navbar", "card", "cta", "pill"]),
};

const BULB_COLORS = [
  { fill: "#f43f5e", glow: "rgba(244, 63, 94, 0.85)" },
  { fill: "#fbbf24", glow: "rgba(251, 191, 36, 0.85)" },
  { fill: "#34d399", glow: "rgba(52, 211, 153, 0.85)" },
  { fill: "#60a5fa", glow: "rgba(96, 165, 250, 0.85)" },
];

/** Subtle twinkling Christmas fairy lights draped along the bottom edge of the floating navbar pill */
export function NavbarFairyLights() {
  const bulbs = Array.from({ length: 12 }, (_, i) => ({
    ...BULB_COLORS[i % BULB_COLORS.length],
    delay: `${(i % 4) * 0.45}s`,
    drop: i % 2 === 0 ? 1 : 3,
  }));

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-4 -bottom-[8px] z-20 flex items-start justify-between"
    >
      {/* Subtle dark garland wire */}
      <div className="absolute inset-x-0 top-0 h-[1.5px] rounded-full bg-emerald-950/80" />

      {bulbs.map((bulb, idx) => (
        <span
          key={idx}
          className="xmas-bulb relative flex flex-col items-center"
          style={{
            marginTop: `${bulb.drop}px`,
            animationDelay: bulb.delay,
          }}
        >
          {/* Socket cap */}
          <span className="block h-[2.5px] w-[4px] rounded-t-sm bg-neutral-700" />
          {/* Glowing bulb */}
          <span
            className="block h-[7px] w-[6px] rounded-b-full rounded-t-[2px]"
            style={{
              backgroundColor: bulb.fill,
              boxShadow: `0 0 8px 1px ${bulb.glow}`,
            }}
          />
        </span>
      ))}
    </div>
  );
}
