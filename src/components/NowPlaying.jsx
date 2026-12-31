import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  CloseIcon,
  PauseIcon,
  SpotifyIcon,
  YouTubeMusicIcon,
} from "./icons/Icons";
import { SeasonalSurfaceCap } from "./seasonal/SeasonalUI";

// Defaults to /api/now-playing which the Vite proxy forwards to the Bun server.
// Override with VITE_NOW_PLAYING_API_URL for a deployed API.
const API_URL =
  import.meta.env.VITE_NOW_PLAYING_API_URL ?? "/api/now-playing";

// ─── helpers ───────────────────────────────────────────────────────────────

/** Human-readable source label for badges */
function sourceMeta(source) {
  switch (source) {
    case "spotify":
      return {
        key: "spotify",
        label: "Spotify",
        detail: "Playing on Spotify",
        icon: <SpotifyIcon />,
      };
    case "listenbrainz":
      return {
        key: "listenbrainz",
        label: "YouTube Music",
        detail: "YouTube Music via ListenBrainz",
        icon: <YouTubeMusicIcon />,
      };
    case "lastfm":
      return {
        key: "lastfm",
        label: "YouTube Music",
        detail: "YouTube Music via Last.fm",
        icon: <YouTubeMusicIcon />,
      };
    default:
      return {
        key: "unknown",
        label: "Music",
        detail: "Listening",
        icon: null,
      };
  }
}

/** Animated audio-wave bars */
function AudioWave() {
  return (
    <div className="np-wave" aria-hidden="true">
      {[0, 120, 80, 200, 160].map((delay, i) => (
        <span key={i} className="np-bar" style={{ animationDelay: `${delay}ms` }} />
      ))}
    </div>
  );
}

/** Small or large album cover with blurred backdrop */
function AlbumCover({ image, size }) {
  if (!image) return null;
  const dim = size === "large" ? "np-cover-lg" : "np-cover-sm";
  return (
    <div className={`np-cover ${dim}`}>
      <div
        className="np-cover-blur"
        style={{ backgroundImage: `url(${image})` }}
        aria-hidden="true"
      />
      <div className="np-cover-shine" />
      <img
        src={image}
        alt=""
        className="np-cover-img"
        loading="lazy"
      />
    </div>
  );
}

/**
 * Links to streaming platforms.
 * When source is Spotify, prefer the direct track URL for Spotify.
 * Search links are available for both platforms.
 */
function MusicLinks({ track, compact }) {
  const q = encodeURIComponent(`${track.title} ${track.artist}`);
  const active =
    track.source === "listenbrainz" || track.source === "lastfm"
      ? "youtube"
      : track.source;

  const links = [
    {
      key: "spotify",
      label: "Spotify",
      href: track.source === "spotify" && track.url
        ? track.url
        : `https://open.spotify.com/search/${q}`,
      icon: <SpotifyIcon />,
    },
    {
      key: "youtube",
      label: "YouTube Music",
      href: `https://music.youtube.com/search?q=${q}`,
      icon: <YouTubeMusicIcon />,
    },
  ];

  return (
    <div className={compact ? "np-links-compact" : "np-links-grid"}>
      {links.map((l) => {
        const isActive = active === l.key;

        return (
          <a
            key={l.label}
            href={l.href}
            target="_blank"
            rel="noreferrer"
            title={`Open on ${l.label}`}
            aria-label={`Open ${track.title} on ${l.label}`}
            className={`${compact ? "np-link-pill" : "np-link-btn"}${isActive ? " np-link--active" : ""}`}
            data-service={l.key}
          >
            <span className="np-link-icon">{l.icon}</span>
            {!compact && <span className="np-link-label">{l.label}</span>}
          </a>
        );
      })}
    </div>
  );
}

/** Progress bar for the modal (Spotify returns progress_ms / duration_ms) */
function ProgressBar({ progress, duration }) {
  if (!duration || progress == null) return null;
  const pct = Math.min(100, (progress / duration) * 100);
  const fmt = (ms) => {
    const s = Math.floor(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  };
  return (
    <div className="np-progress">
      <div className="np-progress-bar">
        <div className="np-progress-fill" style={{ width: `${pct}%` }} />
      </div>
      <div className="np-progress-times">
        <span>{fmt(progress)}</span>
        <span>{fmt(duration)}</span>
      </div>
    </div>
  );
}

function SourceBadge({ source, compact }) {
  const meta = sourceMeta(source);
  if (!meta) return null;
  return (
    <span
      className={compact ? "np-source-pill" : "np-modal-source"}
      data-source={meta.key}
      title={meta.detail}
    >
      {meta.icon && <span className="np-source-icon">{meta.icon}</span>}
      <span>{meta.label}</span>
    </span>
  );
}

// ─── main component ─────────────────────────────────────────────────────────

export default function NowPlaying({ apiUrl = API_URL, className = "" }) {
  const [track, setTrack] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchTrack() {
      try {
        const res = await fetch(apiUrl);
        const data = await res.json();
        if (!cancelled) {
          setTrack(data.track ?? null);
          setLoaded(true);
        }
      } catch {
        if (!cancelled) {
          setTrack(null);
          setLoaded(true);
        }
      }
    }

    fetchTrack();
    const id = window.setInterval(fetchTrack, 10_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [apiUrl]);

  // Card shown only when a track is available; smoothly animates in/out
  const card = (
    <AnimatePresence mode="wait">
      {loaded && track && (
        <motion.div
          key={`track-${track.source}-${track.title}`}
          initial={{ opacity: 0, y: 16, scale: 0.96, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: 10, scale: 0.97, filter: "blur(4px)" }}
          whileHover={{ y: -2 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          data-snow-collider="surface"
          className={`relative ${className}`.trim()}
        >
          <SeasonalSurfaceCap variant="card" />
          <div
            className="np-card np-card--active"
            data-source={track.source || undefined}
            role="button"
            tabIndex={0}
            onClick={() => setIsOpen(true)}
            onKeyDown={(e) => e.key === "Enter" && setIsOpen(true)}
            aria-label={`Now playing: ${track.title} by ${track.artist}. Click to expand.`}
          >
            {track.image && (
              <div className="np-card-art" aria-hidden="true">
                <img src={track.image} alt="" loading="lazy" />
              </div>
            )}
            <div className="np-card-text">
              <span className="np-card-label">
                {track.isPlaying ? "I'm currently listening to" : "Last listened to"}
              </span>
              <span className="np-card-title">{track.title}</span>
              <span className="np-card-artist">{track.artist}</span>
              <SourceBadge source={track.source} compact />
            </div>
            <div className="np-card-right">
              {track.isPlaying ? (
                <AudioWave />
              ) : (
                <span className="np-pill-paused inline-flex items-center" aria-label="Paused">
                  <PauseIcon className="h-3.5 w-3.5" />
                </span>
              )}
              <MusicLinks track={track} compact />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // Expanded modal — portaled to document.body so parent transforms never clip fixed overlay
  const modal =
    typeof document !== "undefined"
      ? createPortal(
          <AnimatePresence>
            {isOpen && track && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="np-overlay"
                onClick={() => setIsOpen(false)}
              >
                <motion.div
                  className="np-modal"
                  data-source={track.source}
                  initial={{ opacity: 0, scale: 0.95, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: 8 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {track.image && (
                    <div
                      className="np-modal-bg"
                      style={{ backgroundImage: `url(${track.image})` }}
                      aria-hidden="true"
                    />
                  )}

                  <button
                    type="button"
                    className="np-modal-close"
                    onClick={() => setIsOpen(false)}
                    aria-label="Close"
                  >
                    <CloseIcon className="h-4 w-4" />
                  </button>

                  <AlbumCover image={track.image} size="large" />

                  <div className="np-modal-body">
                    <div className="np-modal-header">
                      <p className="np-modal-label">
                        {track.isPlaying
                          ? "I\u2019m currently listening to"
                          : "Last listened to"}
                      </p>
                      {track.isPlaying ? (
                        <AudioWave />
                      ) : (
                        <span className="np-modal-paused inline-flex items-center gap-1">
                          <PauseIcon className="h-3 w-3" />
                          <span>Paused</span>
                        </span>
                      )}
                    </div>
                    <h2 className="np-modal-title">{track.title}</h2>
                    <p className="np-modal-artist">{track.artist}</p>
                    {track.album && <p className="np-modal-album">{track.album}</p>}
                    <ProgressBar progress={track.progress} duration={track.duration} />
                    <SourceBadge source={track.source} />
                    <MusicLinks track={track} compact={false} />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )
      : null;

  return (
    <>
      {card}
      {modal}
    </>
  );
}
