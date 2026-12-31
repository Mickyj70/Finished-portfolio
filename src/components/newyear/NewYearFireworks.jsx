import { useEffect, useRef, useState } from "react";
import { EyeOffIcon, SparklesIcon } from "../icons/Icons";

const FIREWORK_PALETTES = [
  ["#fef3c7", "#f6d992", "#f59e0b"], // Champagne gold
  ["#fde68a", "#fbbf24", "#e8a87c"], // Warm alpine amber
  ["#e0e7ff", "#c7cbff", "#9fa3fc"], // Twilight periwinkle
  ["#fffbeb", "#fde68a", "#c7cbff"], // Pearl & starlight
];

/**
 * Editorial 60fps Midnight Alpine Fireworks + Rising Champagne Embers canvas:
 * - Soft painterly fireworks bloom high over the twilight alpine ridge
 * - Gentle champagne-gold & periwinkle embers drift slowly upward from the horizon
 * - Falling sparks bounce off headline letters ([data-snow-collider="letter"]) with
 *   a warm champagne shimmer tap and cascade off card/navbar edges ([data-snow-collider="surface"])
 * - Clicking open background space launches a subtle celebratory burst
 * - Listens for custom "ny-celebrate" event (triggered at midnight or via countdown pill)
 */
export default function NewYearFireworks() {
  const canvasRef = useRef(null);
  const [enabled, setEnabled] = useState(() => {
    if (typeof window === "undefined") return true;
    const saved = localStorage.getItem("ny-fireworks");
    if (saved === "off") return false;
    if (saved === "on") return true;
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  function toggleEffects() {
    setEnabled((prev) => {
      const next = !prev;
      localStorage.setItem("ny-fireworks", next ? "on" : "off");
      return next;
    });
  }

  useEffect(() => {
    if (!enabled) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    let colliders = [];
    const hitCooldown = new WeakMap();

    function getLetterTopRatio(el) {
      const ch = (el.textContent || "").trim();
      if (!ch) return 0.35;
      if (ch === "-" || ch === "–" || ch === "—") return 0.56;
      if (/[A-Z0-9bdfhklti&]/.test(ch)) return 0.16;
      return 0.38;
    }

    function refreshColliders() {
      const nodes = document.querySelectorAll("[data-snow-collider]");
      const next = [];
      for (let i = 0; i < nodes.length; i += 1) {
        const el = nodes[i];
        const rect = el.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) continue;
        if (rect.bottom < -20 || rect.top > height + 20) continue;
        if (el.closest('[aria-hidden="true"]')) continue;

        const kind = el.getAttribute("data-snow-collider");
        const topRatio = kind === "letter" ? getLetterTopRatio(el) : 0;
        next.push({
          el,
          kind,
          left: rect.left,
          right: rect.right,
          top: rect.top + rect.height * topRatio,
          width: rect.width,
        });
      }
      colliders = next;
    }

    refreshColliders();

    let scrollRaf = null;
    function scheduleColliderRefresh() {
      if (scrollRaf !== null) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = null;
        refreshColliders();
      });
    }

    function onResize() {
      resize();
      refreshColliders();
    }

    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", scheduleColliderRefresh, { passive: true });
    const colliderTimer = window.setInterval(refreshColliders, 1200);

    // Pools
    const isMobile = width < 768;
    const EMBER_COUNT = isMobile ? 34 : 60;
    const embers = [];
    const rockets = [];
    const sparks = [];
    const halos = [];

    function spawnEmber(randomY = false) {
      const isGold = Math.random() < 0.72;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 10 + Math.random() * 50,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -(0.22 + Math.random() * 0.45),
        r: 0.9 + Math.random() * 1.65,
        phase: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random() * 0.025,
        baseAlpha: 0.22 + Math.random() * 0.42,
        color: isGold ? "248, 218, 146" : "186, 192, 255",
      };
    }

    for (let i = 0; i < EMBER_COUNT; i += 1) {
      embers.push(spawnEmber(true));
    }

    function burstAt(x, y, scale = 1) {
      const palette =
        FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
      const count = Math.round((isMobile ? 22 : 34) * scale);

      halos.push({
        x,
        y,
        r: 12 * scale,
        maxR: (62 + Math.random() * 34) * scale,
        alpha: 0.34,
        color: palette[0],
      });

      for (let i = 0; i < count; i += 1) {
        if (sparks.length > 260) break;
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = (1.35 + Math.random() * 2.45) * scale;
        const color = palette[i % palette.length];
        sparks.push({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.011 + Math.random() * 0.008,
          r: 1.25 + Math.random() * 1.15,
          color,
          bounces: 0,
          lastCollider: null,
        });
      }
    }

    function launchRocket(targetX, targetY, scale = 1) {
      // Keep ambient rockets framing the left/right sky flanks if not explicitly aimed
      const x =
        typeof targetX === "number"
          ? targetX
          : Math.random() < 0.5
            ? width * (0.12 + Math.random() * 0.25)
            : width * (0.63 + Math.random() * 0.25);
      const ty =
        typeof targetY === "number"
          ? targetY
          : height * (0.12 + Math.random() * 0.22);

      const startY = Math.min(height * 0.78, ty + 180 + Math.random() * 120);
      const startX = x + (Math.random() - 0.5) * 44;
      const steps = 34 + Math.random() * 14;

      rockets.push({
        x: startX,
        y: startY,
        px: startX,
        py: startY,
        vx: (x - startX) / steps,
        vy: (ty - startY) / steps,
        targetY: ty,
        scale,
        color: "#fde68a",
      });
    }

    function triggerLetterReaction(el) {
      const now = performance.now();
      const prev = hitCooldown.get(el) || 0;
      if (now - prev < 360) return;
      hitCooldown.set(el, now);
      el.classList.remove("ny-letter-hit");
      void el.offsetWidth;
      el.classList.add("ny-letter-hit");
      window.setTimeout(() => el.classList.remove("ny-letter-hit"), 360);
    }

    // Launch a subtle opening salute right after the hero blur-in settles
    const introTimeout1 = window.setTimeout(() => {
      if (!document.hidden && window.scrollY < height * 0.8) {
        launchRocket(width * 0.22, height * 0.21, 0.95);
      }
    }, 950);
    const introTimeout2 = window.setTimeout(() => {
      if (!document.hidden && window.scrollY < height * 0.8) {
        launchRocket(width * 0.78, height * 0.18, 1.05);
      }
    }, 1750);

    // Periodic restrained alpine fireworks (only when near top or gentle everywhere)
    const launchTimer = window.setInterval(() => {
      if (document.hidden) return;
      if (rockets.length >= 2 || sparks.length > 180) return;
      const inHero = window.scrollY < height * 0.85;
      if (!inHero && Math.random() > 0.35) return;
      launchRocket(undefined, undefined, 0.82 + Math.random() * 0.3);
    }, isMobile ? 4200 : 3200);

    // Click empty background space to launch a custom firework
    function onPointerDown(e) {
      if (e.target.closest("a, button, input, textarea, [role='button']")) return;
      if (e.clientY > height * 0.82) return;
      launchRocket(e.clientX, Math.max(60, e.clientY), 1.05);
    }
    window.addEventListener("pointerdown", onPointerDown);

    // Celebratory volley (triggered at midnight or clicking the 2027 pill)
    const celebrationTimers = [];
    function onCelebrate() {
      const points = [
        [0.2, 0.22, 1.1],
        [0.5, 0.15, 1.2],
        [0.8, 0.2, 1.1],
        [0.34, 0.27, 0.95],
        [0.68, 0.25, 1.0],
      ];
      points.forEach(([rx, ry, sc], idx) => {
        const id = window.setTimeout(() => {
          launchRocket(width * rx, height * ry, sc);
        }, idx * 240);
        celebrationTimers.push(id);
      });
    }
    window.addEventListener("ny-celebrate", onCelebrate);

    let rafId = null;

    function tick() {
      rafId = requestAnimationFrame(tick);
      if (document.hidden) return;

      ctx.clearRect(0, 0, width, height);

      // 1. Rising champagne embers
      for (let i = 0; i < embers.length; i += 1) {
        const e = embers[i];
        e.phase += e.speed;
        e.x += e.vx + Math.sin(e.phase) * 0.2;
        e.y += e.vy;

        if (e.y < -12 || e.x < -20 || e.x > width + 20) {
          embers[i] = spawnEmber(false);
          continue;
        }

        const twinkle = 0.55 + 0.45 * Math.sin(e.phase * 1.6);
        const alpha = e.baseAlpha * twinkle;
        ctx.fillStyle = `rgba(${e.color}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Soft bloom halos
      for (let i = halos.length - 1; i >= 0; i -= 1) {
        const h = halos[i];
        h.r += (h.maxR - h.r) * 0.12;
        h.alpha *= 0.92;
        if (h.alpha < 0.01) {
          halos.splice(i, 1);
          continue;
        }
        const grad = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, h.r);
        grad.addColorStop(0, h.color);
        grad.addColorStop(1, "rgba(253, 230, 138, 0)");
        ctx.save();
        ctx.globalAlpha = h.alpha;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Ascending rockets
      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const r = rockets[i];
        r.px = r.x;
        r.py = r.y;
        r.x += r.vx;
        r.y += r.vy;

        ctx.strokeStyle = "rgba(253, 230, 138, 0.55)";
        ctx.lineWidth = 1.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(r.px, r.py);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        ctx.fillStyle = "#fffbeb";
        ctx.beginPath();
        ctx.arc(r.x, r.y, 1.8, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY) {
          burstAt(r.x, r.y, r.scale);
          rockets.splice(i, 1);
        }
      }

      // 4. Firework sparks with gravity, silky trails & letter/surface bounce
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.px = s.x;
        s.py = s.y;
        s.vx *= 0.975;
        s.vy = s.vy * 0.978 + 0.042;
        s.x += s.vx;
        s.y += s.vy;
        s.life -= s.decay;

        if (s.life <= 0 || s.y > height + 20) {
          sparks.splice(i, 1);
          continue;
        }

        // Bounce downward-falling sparks off headline letters and navbar/cards
        if (s.vy > 0 && s.bounces < 2) {
          for (let c = 0; c < colliders.length; c += 1) {
            const box = colliders[c];
            if (box.el === s.lastCollider) continue;

            if (
              s.x >= box.left + 1 &&
              s.x <= box.right - 1 &&
              s.py <= box.top + 5 &&
              s.y >= box.top - 1 &&
              s.y <= box.top + 14
            ) {
              const isLetter = box.kind === "letter";
              s.y = box.top - 1;
              s.vy = -(Math.abs(s.vy) * 0.52 + 0.5);
              const centerBias =
                (s.x - (box.left + box.width * 0.5)) / Math.max(box.width, 16);
              s.vx += centerBias * 1.1 + (Math.random() - 0.5) * 1.1;
              s.bounces += 1;
              s.lastCollider = box.el;
              if (isLetter) triggerLetterReaction(box.el);
              break;
            }
          }
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.r * 0.95;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        ctx.fillStyle = "#fffbeb";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (scrollRaf !== null) cancelAnimationFrame(scrollRaf);
      window.clearTimeout(introTimeout1);
      window.clearTimeout(introTimeout2);
      celebrationTimers.forEach((id) => window.clearTimeout(id));
      window.clearInterval(launchTimer);
      window.clearInterval(colliderTimer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", scheduleColliderRefresh);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("ny-celebrate", onCelebrate);
    };
  }, [enabled]);

  return (
    <>
      {enabled && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[55]"
        />
      )}

      {/* Subtle New Year fireworks toggle pill in bottom-left */}
      <button
        type="button"
        onClick={toggleEffects}
        aria-label={
          enabled ? "Disable New Year fireworks" : "Enable New Year fireworks"
        }
        title={enabled ? "Turn off fireworks" : "Turn on fireworks"}
        className="fixed bottom-6 left-5 z-40 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#121216]/80 px-3 py-2 font-outfit text-xs text-neutral-300 shadow-[0_12px_32px_rgba(0,0,0,0.5)] backdrop-blur-xl transition hover:border-amber-200/35 hover:text-white"
      >
        {enabled ? (
          <SparklesIcon className="h-3.5 w-3.5 text-amber-200" />
        ) : (
          <EyeOffIcon className="h-3.5 w-3.5 text-neutral-500" />
        )}
        <span className="hidden sm:inline">
          {enabled ? "Fireworks on" : "Fireworks off"}
        </span>
      </button>
    </>
  );
}
