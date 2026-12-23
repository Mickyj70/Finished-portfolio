import { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import PropTypes from "prop-types";
import BugGame from "../BugGame";
import {
  CloseIcon,
  MenuIcon,
  SlidingArrowBox,
} from "../icons/Icons";

const menuItems = [
  { name: "About", target: "#about" },
  { name: "Works", target: "#works" },
  { name: "Blog", target: "/blog" },
  { name: "Contact", target: "#contact" },
];

function NavbarLink({ target, ...props }) {
  const { pathname } = useLocation();

  if (!target.startsWith("#")) return <Link to={target} {...props} />;
  if (pathname === "/") return <a href={target} {...props} />;
  return <Link to={`/${target}`} {...props} />;
}

NavbarLink.propTypes = {
  target: PropTypes.string.isRequired,
};

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const logoTaps = useRef([]);
  const { pathname } = useLocation();

  const isHome = pathname === "/";
  const showPill = scrolled || !isHome;

  function handleLogoClick(event) {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    closeMenu();
    const now = Date.now();
    logoTaps.current = [...logoTaps.current.filter((time) => now - time < 1800), now];
    if (logoTaps.current.length === 3) {
      event.preventDefault();
      logoTaps.current = [];
      setGameOpen(true);
    }
  }

  const toggleMenu = () => setIsOpen((prev) => !prev);
  const closeMenu = () => setIsOpen(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 160);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      {/* ── LAYER A: Hero Top Editorial Bar (Desktop + Mobile, borderless) ── */}
      {isHome && (
        <div
          aria-hidden={showPill}
          className={`px-5 py-5 transition-all duration-300 ease-out sm:px-9 sm:py-6 ${
            showPill
              ? "pointer-events-none -translate-y-3 opacity-0"
              : "pointer-events-auto translate-y-0 opacity-100"
          }`}
        >
          <nav
            aria-label="Primary"
            className="mx-auto flex max-w-7xl items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] md:items-start"
          >
            {/* Desktop vertical left links */}
            <ul className="hidden flex-col gap-2 md:flex">
              {menuItems.map((item) => (
                <li key={item.name}>
                  <NavbarLink
                    target={item.target}
                    onClick={closeMenu}
                    className="block w-fit text-[13.5px] font-normal tracking-[-0.01em] text-white/75 transition-colors hover:text-white"
                  >
                    {item.name}
                  </NavbarLink>
                </li>
              ))}
            </ul>

            {/* Brand mark (triple-tap opens Catch the Bug!) */}
            <NavbarLink
              target="#home"
              onClick={handleLogoClick}
              className="inline-flex items-center gap-2 whitespace-nowrap font-outfit text-lg font-semibold tracking-tight text-white transition-opacity hover:opacity-80 md:justify-self-center"
            >
              <img
                src="/mikedev-mark.svg"
                alt=""
                width="26"
                height="26"
                className="block shrink-0 rounded-md"
              />
              <span>Mike Dev</span>
            </NavbarLink>

            {/* Right CTA / Mobile Menu Button */}
            <div className="flex items-center justify-end gap-2.5 md:justify-self-end">
              <NavbarLink
                target="#contact"
                onClick={closeMenu}
                className="hero-cta-pill hidden md:inline-flex"
              >
                <span>Get in touch</span>
                <SlidingArrowBox />
              </NavbarLink>

              <button
                type="button"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-black/30 text-lg text-white backdrop-blur-md transition hover:bg-white/20 md:hidden"
                onClick={toggleMenu}
                aria-label="Toggle menu"
                aria-expanded={isOpen}
              >
                {isOpen ? (
                  <CloseIcon className="h-5 w-5" />
                ) : (
                  <MenuIcon className="h-5 w-5" />
                )}
              </button>
            </div>
          </nav>
        </div>
      )}

      {/* ── LAYER B: Scrolled / Subpage Floating Dark Glass Pill ── */}
      <div
        aria-hidden={!showPill}
        className={`fixed inset-x-0 top-0 px-4 pt-3.5 transition-all duration-300 ease-out sm:px-6 ${
          showPill
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-4 opacity-0"
        }`}
      >
        <nav
          aria-label="Floating navigation"
          className="mx-auto flex w-full max-w-md items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121216]/85 py-2 pl-3.5 pr-2 shadow-[0_16px_42px_rgba(0,0,0,0.6)] backdrop-blur-xl md:w-fit md:max-w-none md:gap-6 md:pl-5"
        >
          <NavbarLink
            target="#home"
            onClick={handleLogoClick}
            className="inline-flex items-center gap-2 whitespace-nowrap font-outfit text-base font-semibold tracking-tight text-white transition-opacity hover:opacity-80"
          >
            <img
              src="/mikedev-mark.svg"
              alt=""
              width="24"
              height="24"
              className="block shrink-0 rounded-md"
            />
            <span>Mike Dev</span>
          </NavbarLink>

          <ul className="hidden items-center gap-5 md:flex">
            {menuItems.map((item) => (
              <li key={item.name}>
                <NavbarLink
                  target={item.target}
                  onClick={closeMenu}
                  className="text-[13.5px] font-normal text-neutral-300 transition-colors hover:text-white"
                >
                  {item.name}
                </NavbarLink>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <NavbarLink
              target="#contact"
              onClick={closeMenu}
              className="inline-flex rounded-[10px] bg-white px-3.5 py-2 font-outfit text-xs font-medium text-neutral-950 transition hover:bg-neutral-200 sm:text-[13px]"
            >
              Get in touch
            </NavbarLink>

            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-base text-white transition hover:bg-white/15 md:hidden"
              onClick={toggleMenu}
              aria-label="Toggle menu"
              aria-expanded={isOpen}
            >
              {isOpen ? (
                <CloseIcon className="h-4 w-4" />
              ) : (
                <MenuIcon className="h-4 w-4" />
              )}
            </button>
          </div>
        </nav>
      </div>

      {/* ── Mobile Navigation Drawer ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto fixed inset-x-4 top-[74px] mx-auto max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#121216]/95 p-4 shadow-[0_24px_60px_rgba(0,0,0,0.75)] backdrop-blur-2xl md:hidden"
          >
            <ul className="flex flex-col space-y-1">
              {[{ name: "Home", target: "#home" }, ...menuItems].map((item) => (
                <li key={item.name}>
                  <NavbarLink
                    target={item.target}
                    onClick={closeMenu}
                    className="block rounded-xl px-3.5 py-2.5 font-outfit text-base font-normal text-neutral-200 transition hover:bg-white/[0.06] hover:text-white"
                  >
                    {item.name}
                  </NavbarLink>
                </li>
              ))}
            </ul>

            <div className="mt-3 border-t border-white/10 pt-3">
              <NavbarLink
                target="#contact"
                onClick={closeMenu}
                className="flex w-full items-center justify-center rounded-xl bg-white py-2.5 font-outfit text-sm font-medium text-neutral-950 transition hover:bg-neutral-200"
              >
                Get in touch
              </NavbarLink>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {gameOpen && <BugGame onClose={() => setGameOpen(false)} />}
    </header>
  );
};

export default Navbar;
