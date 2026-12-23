import PropTypes from "prop-types";
import {
  FiArrowLeft,
  FiArrowRight,
  FiArrowUp,
  FiArrowUpRight,
  FiCalendar,
  FiChevronLeft,
  FiChevronRight,
  FiCpu,
  FiDownload,
  FiGithub,
  FiGrid,
  FiLayers,
  FiMail,
  FiMapPin,
  FiMenu,
  FiPause,
  FiPhone,
  FiServer,
  FiX,
} from "react-icons/fi";
import { SiSpotify, SiX, SiYoutubemusic } from "react-icons/si";

export {
  FiArrowLeft as ArrowLeftIcon,
  FiArrowRight as ArrowRightIcon,
  FiArrowUp as ArrowUpIcon,
  FiArrowUpRight as ArrowUpRightIcon,
  FiCalendar as CalendarIcon,
  FiChevronLeft as ChevronLeftIcon,
  FiChevronRight as ChevronRightIcon,
  FiCpu as CpuIcon,
  FiDownload as DownloadIcon,
  FiGithub as GithubIcon,
  FiGrid as GridIcon,
  FiLayers as LayersIcon,
  FiMail as MailIcon,
  FiMapPin as MapPinIcon,
  FiMenu as MenuIcon,
  FiPause as PauseIcon,
  FiPhone as PhoneIcon,
  FiServer as ServerIcon,
  FiX as CloseIcon,
  SiX as XIcon,
};

export function SpotifyIcon({ className = "h-3.5 w-3.5" }) {
  return <SiSpotify className={`${className} text-[#1ED760]`} aria-hidden="true" />;
}

SpotifyIcon.propTypes = {
  className: PropTypes.string,
};

export function YouTubeMusicIcon({ className = "h-3.5 w-3.5" }) {
  return (
    <SiYoutubemusic className={`${className} text-[#FF0000]`} aria-hidden="true" />
  );
}

YouTubeMusicIcon.propTypes = {
  className: PropTypes.string,
};

/** Reusable micro1-style sliding double-chevron pill box using react-icons */
export function SlidingArrowBox() {
  return (
    <span className="hero-cta-arrow-box" aria-hidden="true">
      <FiChevronRight className="arrow-out" />
      <FiChevronRight className="arrow-in" />
    </span>
  );
}
