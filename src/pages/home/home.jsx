import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import PropTypes from "prop-types";
import NowPlaying from "../../components/NowPlaying";
import { SnowCap } from "../../components/christmas/HolidayAccents";
import {
  DownloadIcon,
  GithubIcon,
  MailIcon,
  SlidingArrowBox,
  XIcon,
} from "../../components/icons/Icons";
import heroTwilight from "../../assets/hero-twilight.jpg";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

/** Splits headline text into word-safe letter colliders so snowflakes bounce & react with letters */
function SnowHeadlineLine({ text }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, wIdx) => (
        <span key={`${word}-${wIdx}`} className="inline-block whitespace-nowrap">
          {Array.from(word).map((char, cIdx) => (
            <span
              key={`${wIdx}-${cIdx}`}
              data-snow-collider="letter"
              className="snow-letter"
            >
              {char}
            </span>
          ))}
          {wIdx < words.length - 1 && <span>&nbsp;</span>}
        </span>
      ))}
    </>
  );
}

SnowHeadlineLine.propTypes = {
  text: PropTypes.string.isRequired,
};

/** Atmospheric distant bird silhouette for the twilight sky */
function BirdSilhouette({ className }) {
  return (
    <svg className={className} viewBox="0 0 64 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M32 16.5C27.5 10.2 19 4.5 2 3.2c9.5 3.6 16.8 8.3 22.8 14.3 2.5 2.4 5.2 2.8 7.2 2.8s4.7-.4 7.2-2.8C45.2 11.5 52.5 6.8 62 3.2 45 4.5 36.5 10.2 32 16.5Z"
      />
    </svg>
  );
}

BirdSilhouette.propTypes = {
  className: PropTypes.string,
};

const Home = () => {
  const heroRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -52]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.15]);

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative isolate flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-[#0b0b0d] px-5 pb-20 pt-24 sm:px-8 sm:pb-24 sm:pt-28"
    >
      {/* Layer 1: Twilight Alpine Ridge + Blur-in Reveal + Scroll Parallax */}
      <motion.div
        style={{ y: bgY }}
        className="hero-twilight-bg pointer-events-none absolute -inset-x-[2%] -inset-y-[4%] z-[1]"
        aria-hidden="true"
      >
        <img
          src={heroTwilight}
          alt=""
          className="hero-twilight-img h-full w-full object-cover object-[50%_70%] brightness-[0.93] contrast-[1.03]"
        />
      </motion.div>

      {/* Layer 2: Soft Top Vignette for Nav & Headline Contrast */}
      <div
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background:
            "linear-gradient(180deg, rgba(10,12,16,0.42) 0%, rgba(10,12,16,0.08) 28%, transparent 56%), radial-gradient(ellipse 80% 55% at 50% 42%, rgba(15,18,24,0.12) 0%, transparent 72%)",
        }}
        aria-hidden="true"
      />

      {/* Layer 3: Animated 35mm SVG Film Grain */}
      <div
        className="hero-twilight-grain pointer-events-none absolute -inset-1/2 z-[3] h-[200%] w-[200%] opacity-[0.22]"
        aria-hidden="true"
      />

      {/* Layer 4: Ambient Distant Birds Gliding Across Dusk Sky (2 Continuous Flocks) */}
      <div
        className="pointer-events-none absolute inset-0 z-[4] overflow-hidden"
        aria-hidden="true"
      >
        <div className="hero-flock-left absolute right-0 top-[18%] h-20 w-44 text-[#11141c] drop-shadow-[0_1px_4px_rgba(255,255,255,0.14)] sm:top-[16%]">
          <BirdSilhouette className="hero-bird-1 absolute left-0 top-4 w-9 sm:w-11" />
          <BirdSilhouette className="hero-bird-2 absolute left-11 top-0 w-7 opacity-85 sm:left-14 sm:w-8" />
          <BirdSilhouette className="hero-bird-3 absolute left-20 top-7 w-6 opacity-75 sm:left-24 sm:w-7" />
          <BirdSilhouette className="hero-bird-4 absolute left-28 top-2 w-5 opacity-60 sm:left-32 sm:w-6" />
        </div>

        <div className="hero-flock-right absolute left-0 top-[26%] h-14 w-28 text-[#141720] drop-shadow-[0_1px_3px_rgba(255,255,255,0.1)]">
          <BirdSilhouette className="hero-bird-2 absolute left-0 top-2 w-7 sm:w-8" />
          <BirdSilhouette className="hero-bird-3 absolute left-9 top-6 w-5 opacity-75 sm:w-6" />
        </div>
      </div>

      {/* Layer 5: Color-Matched Atmospheric Blur-Out Intro Curtain */}
      <div
        className="hero-twilight-loader pointer-events-none absolute inset-0 z-[5]"
        aria-hidden="true"
      />

      {/* Layer 6: Seamless Misty Dark Dissolve into #0b0b0d Body */}
      <div
        className="pointer-events-none absolute -bottom-44 left-1/2 z-[6] h-64 w-[155%] -translate-x-1/2 rounded-[50%] bg-[#0b0b0d] blur-[48px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[6] h-32 bg-gradient-to-b from-transparent via-[#0b0b0d]/75 to-[#0b0b0d]"
        aria-hidden="true"
      />

      {/* Foreground Content */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center text-center"
      >
        <motion.div
          initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.95, delay: 0.42, ease: EASE_OUT_EXPO }}
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/25 px-3.5 py-1 text-xs font-normal tracking-wide text-white/85 backdrop-blur-md"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#9fa3fc] shadow-[0_0_10px_rgba(159,163,252,0.9)]" />
          <span>Mike, Software Engineer</span>
        </motion.div>

        <h1 className="font-outfit text-[2.1rem] font-normal leading-[1.12] tracking-[-0.028em] text-white/95 drop-shadow-[0_4px_32px_rgba(0,0,0,0.28)] sm:text-5xl md:text-6xl">
          <motion.span
            initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1.1, delay: 0.52, ease: EASE_OUT_EXPO }}
            className="block"
          >
            <SnowHeadlineLine text="Building full-stack products" />
          </motion.span>
          <motion.span
            initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1.1, delay: 0.66, ease: EASE_OUT_EXPO }}
            className="block"
          >
            <SnowHeadlineLine text="across web, mobile & Web3" />
          </motion.span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.0, delay: 0.8, ease: EASE_OUT_EXPO }}
          className="mt-4 max-w-md text-sm leading-relaxed text-white/75 sm:mt-5 sm:max-w-xl sm:text-base"
        >
          Clean interfaces, fast APIs, and reliable systems shipped end-to-end.
        </motion.p>

        {/* Primary CTA + Quick Links */}
        <motion.div
          initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.95, delay: 0.92, ease: EASE_OUT_EXPO }}
          className="mt-7 flex w-full max-w-md flex-col items-center gap-3 sm:mt-8 sm:w-auto sm:max-w-none sm:flex-row sm:flex-wrap sm:justify-center"
        >
          <a
            href="#works"
            data-snow-collider="surface"
            className="hero-cta-pill relative w-full justify-between sm:w-auto sm:justify-start"
          >
            <SnowCap variant="cta" />
            <span>View projects</span>
            <SlidingArrowBox />
          </a>

          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:justify-center sm:gap-2.5">
            <a
              className="hero-glass-btn relative"
              data-snow-collider="surface"
              href="https://github.com/Mickyj70"
              target="_blank"
              rel="noopener noreferrer"
            >
              <SnowCap variant="pill" />
              <GithubIcon className="h-4 w-4" />
              <span>GitHub</span>
            </a>

            <a
              className="hero-glass-btn relative"
              data-snow-collider="surface"
              href="https://x.com/IAmMicky7"
              target="_blank"
              rel="noopener noreferrer"
            >
              <SnowCap variant="pill" />
              <XIcon className="h-3.5 w-3.5" />
              <span>Twitter</span>
            </a>

            <a
              className="hero-glass-btn relative"
              data-snow-collider="surface"
              href="mailto:michael.o.joseph777@gmail.com"
            >
              <SnowCap variant="pill" />
              <MailIcon className="h-4 w-4" />
              <span>Email</span>
            </a>

            <a
              className="hero-glass-btn relative"
              data-snow-collider="surface"
              href={`${import.meta.env.BASE_URL}Michael-Joseph-CV.pdf`}
              download
            >
              <SnowCap variant="pill" />
              <DownloadIcon className="h-4 w-4" />
              <span>Download CV</span>
            </a>
          </div>
        </motion.div>

        {/* Live Now Playing Card (matches CTA row width for visual symmetry) */}
        <div className="hero-now-playing w-full max-w-md text-left sm:max-w-[636px]">
          <NowPlaying
            className="mt-8 sm:mt-9"
            apiUrl={
              import.meta.env.VITE_NOW_PLAYING_API_URL ?? "/api/now-playing"
            }
          />
        </div>
      </motion.div>

      {/* Subtle Scroll Hairline */}
      <motion.a
        href="#about"
        aria-label="Scroll to About"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, delay: 1.25 }}
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 sm:block"
      >
        <div className="hero-scroll-hairline relative h-10 w-px overflow-hidden bg-gradient-to-b from-white/50 to-transparent" />
      </motion.a>
    </section>
  );
};

export default Home;
