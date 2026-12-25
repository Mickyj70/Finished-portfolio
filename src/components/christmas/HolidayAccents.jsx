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

/** Organic pillowy snowdrift sitting along the top edge of the navbar pill or CTA */
export function SnowCap({ variant = "navbar" }) {
  const mounds =
    variant === "cta"
      ? [
          { left: "10%", width: "26%", height: 5 },
          { left: "34%", width: "30%", height: 6 },
          { left: "62%", width: "24%", height: 4.5 },
        ]
      : [
          { left: "3%", width: "13%", height: 6 },
          { left: "14%", width: "16%", height: 8 },
          { left: "28%", width: "12%", height: 5.5 },
          { left: "39%", width: "17%", height: 7.5 },
          { left: "54%", width: "13%", height: 5.5 },
          { left: "65%", width: "16%", height: 8 },
          { left: "79%", width: "15%", height: 6 },
        ];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-2 -top-[4px] z-20 h-3 overflow-visible"
    >
      {/* Continuous soft frosted base rim */}
      <div className="absolute inset-x-1 top-[2px] h-[3.5px] rounded-full bg-gradient-to-b from-white via-white/95 to-sky-100/80 shadow-[0_1px_6px_rgba(255,255,255,0.45)]" />
      {/* Pillowy organic drift mounds */}
      {mounds.map((m, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-gradient-to-b from-white via-[#f8fafc] to-[#e2e8f0]"
          style={{
            left: m.left,
            width: m.width,
            height: `${m.height}px`,
            top: `${4 - m.height * 0.72}px`,
            boxShadow: "0 1px 4px rgba(186, 230, 253, 0.35)",
          }}
        />
      ))}
    </div>
  );
}

SnowCap.propTypes = {
  variant: PropTypes.oneOf(["navbar", "cta"]),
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
