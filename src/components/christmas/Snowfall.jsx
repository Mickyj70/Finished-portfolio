import { useEffect, useRef, useState } from "react";
import { SnowflakeIcon, SnowflakeOffIcon } from "../icons/Icons";

/**
 * Interactive 60fps Christmas snowfall canvas:
 * - Mix of soft glowing snowflakes + occasional rotating 8-point frost crystals
 * - Real DOM collision detection with hero letters ([data-snow-collider="letter"])
 *   and navbar / pill surfaces ([data-snow-collider="surface"])
 * - Snowflakes bounce, spawn frost micro-sparkles, briefly shimmer the letter they tap,
 *   or settle and pile lightly along the top of letters & the navbar
 * - Moving the cursor creates a subtle wind gust that swirls flakes & blows resting snow off
 */
export default function Snowfall() {
  const canvasRef = useRef(null);
  const [enabled, setEnabled] = useState(() => {
    if (typeof window === "undefined") return true;
    const saved = localStorage.getItem("xmas-snow");
    if (saved === "off") return false;
    if (saved === "on") return true;
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  function toggleSnow() {
    setEnabled((prev) => {
      const next = !prev;
      localStorage.setItem("xmas-snow", next ? "on" : "off");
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

    // Cached DOM colliders refreshed on resize/scroll/periodic tick
    let colliders = [];
    const hitCooldown = new WeakMap();

    /** Estimate visual top offset inside a glyph's inline-block line box */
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

        // Skip hidden navbar layer (opacity: 0 or aria-hidden parent)
        if (el.closest('[aria-hidden="true"]')) continue;

        const kind = el.getAttribute("data-snow-collider");
        const topRatio = kind === "letter" ? getLetterTopRatio(el) : 0;
        const topOffset = rect.height * topRatio;
        next.push({
          el,
          kind,
          topRatio,
          left: rect.left,
          right: rect.right,
          top: rect.top + topOffset,
          bottom: rect.bottom,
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

    // Mouse wind gust tracker
    const mouse = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };
    function onPointerMove(e) {
      if (mouse.active) {
        mouse.vx = (e.clientX - mouse.x) * 0.25;
        mouse.vy = (e.clientY - mouse.y) * 0.25;
      }
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    }
    function onPointerLeave() {
      mouse.active = false;
      mouse.vx = 0;
      mouse.vy = 0;
    }
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);

    // Flake & sparkle pools
    const isMobile = width < 768;
    const FLAKE_COUNT = isMobile ? 58 : 105;
    const MAX_RESTING = isMobile ? 65 : 140;
    const flakes = [];
    const sparkles = [];
    const resting = [];

    function spawnFlake(randomY = false) {
      const isCrystal = Math.random() < 0.16;
      const radius = isCrystal
        ? 3.2 + Math.random() * 2.4
        : 1.2 + Math.random() * 2.3;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -12 - Math.random() * 40,
        vx: (Math.random() - 0.5) * 0.45,
        vy: isCrystal ? 0.65 + Math.random() * 0.55 : 0.75 + Math.random() * 1.05,
        radius,
        opacity: isCrystal ? 0.75 + Math.random() * 0.25 : 0.45 + Math.random() * 0.48,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.012 + Math.random() * 0.018,
        swayAmp: 0.22 + Math.random() * 0.35,
        rotation: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.025,
        isCrystal,
        bounces: 0,
        lastCollider: null,
      };
    }

    for (let i = 0; i < FLAKE_COUNT; i += 1) {
      flakes.push(spawnFlake(true));
    }

    function spawnSparkles(x, y, count = 3) {
      for (let i = 0; i < count; i += 1) {
        if (sparkles.length > 90) break;
        sparkles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 2.1,
          vy: -0.6 - Math.random() * 1.4,
          life: 1,
          decay: 0.038 + Math.random() * 0.025,
          r: 0.9 + Math.random() * 1.1,
        });
      }
    }

    function spawnSpill(x, y, dir) {
      // Spills a mini cascade of 2-3 snow particles gently tumbling over a card/navbar edge
      const count = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < count; i += 1) {
        if (sparkles.length > 120) break;
        sparkles.push({
          x: x + dir * (2 + Math.random() * 4),
          y: y + Math.random() * 2,
          vx: dir * (0.45 + Math.random() * 0.95),
          vy: 0.25 + Math.random() * 0.55,
          life: 1,
          decay: 0.018 + Math.random() * 0.014,
          r: 1.3 + Math.random() * 1.1,
        });
      }
    }

    function triggerLetterReaction(el) {
      const now = performance.now();
      const prev = hitCooldown.get(el) || 0;
      if (now - prev < 420) return;
      hitCooldown.set(el, now);
      el.classList.remove("snow-letter-hit");
      // Force quick restart only on cooled-down glyph
      void el.offsetWidth;
      el.classList.add("snow-letter-hit");
      window.setTimeout(() => el.classList.remove("snow-letter-hit"), 340);
    }

    function drawCrystal(x, y, r, rot, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = `rgba(240, 249, 255, ${alpha})`;
      ctx.lineWidth = 1.05;
      ctx.lineCap = "round";
      for (let i = 0; i < 4; i += 1) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(-r, 0);
        ctx.lineTo(r, 0);
        ctx.stroke();
      }
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha + 0.15)})`;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    let rafId = null;

    function tick() {
      rafId = requestAnimationFrame(tick);
      if (document.hidden) return;

      ctx.clearRect(0, 0, width, height);

      // Decay cursor velocity gently
      mouse.vx *= 0.88;
      mouse.vy *= 0.88;

      // 1. Update & render resting snow perched on navbar/letters
      for (let i = resting.length - 1; i >= 0; i -= 1) {
        const p = resting[i];
        p.life -= p.decay;

        // Track parent element position live so snow stays glued to navbar/letters during scroll
        if (p.el) {
          const rect = p.el.getBoundingClientRect();
          if (
            rect.width < 2 ||
            rect.bottom < -10 ||
            rect.top > height + 10 ||
            p.el.closest('[aria-hidden="true"]')
          ) {
            resting.splice(i, 1);
            continue;
          }
          p.x = rect.left + p.offsetX;
          p.y = rect.top + p.offsetY;
        }

        // Mouse gust blows resting snow off into sparkles!
        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          if (dx * dx + dy * dy < 3200) {
            spawnSparkles(p.x, p.y, 2);
            resting.splice(i, 1);
            continue;
          }
        }

        if (p.life <= 0) {
          // On surface edges, gently spill a puff of snow over the lip as old snow sheds
          if (p.kind === "surface" && Math.random() < 0.45) {
            spawnSpill(p.x, p.y + 2, p.slideDir || 1);
          }
          resting.splice(i, 1);
          continue;
        }

        const alpha = Math.min(p.opacity, p.life * 1.4);
        ctx.fillStyle = `rgba(248, 250, 252, ${alpha})`;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.r * 1.35, p.r * 0.78, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Update & render falling flakes + collisions
      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.swayPhase += f.swaySpeed;
        f.rotation += f.rotSpeed;

        // Gravity & gentle sway
        f.vx += Math.sin(f.swayPhase) * 0.012;
        f.vx *= 0.985;
        f.vy = Math.min(f.vy + 0.028, f.isCrystal ? 1.55 : 2.15);

        // Subtle wind swirl near mouse pointer
        if (mouse.active) {
          const dx = f.x - mouse.x;
          const dy = f.y - mouse.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 9000 && distSq > 4) {
            const force = (1 - Math.sqrt(distSq) / 95) * 0.35;
            f.vx += (dx > 0 ? 1 : -1) * force + mouse.vx * 0.06;
            f.vy += mouse.vy * 0.04;
          }
        }

        const prevY = f.y;
        f.x += f.vx + Math.sin(f.swayPhase) * f.swayAmp;
        f.y += f.vy;

        // Check top-surface collisions when falling downward
        if (f.vy > 0 && f.bounces < 2) {
          for (let c = 0; c < colliders.length; c += 1) {
            const box = colliders[c];
            if (box.el === f.lastCollider) continue;

            if (
              f.x >= box.left + 1 &&
              f.x <= box.right - 1 &&
              prevY <= box.top + 4 &&
              f.y >= box.top - 1 &&
              f.y <= box.top + 14
            ) {
              const isLetter = box.kind === "letter";
              const settleChance = isLetter ? 0.24 : 0.48;
              const edgeDistLeft = f.x - box.left;
              const edgeDistRight = box.right - f.x;
              const nearLeftEdge = !isLetter && edgeDistLeft < 18;
              const nearRightEdge = !isLetter && edgeDistRight < 18;

              if (nearLeftEdge || nearRightEdge) {
                // Spill gracefully over the rounded corner of the navbar / Now Playing card!
                const dir = nearLeftEdge ? -1 : 1;
                f.y = box.top + 1;
                f.vx = dir * (0.85 + Math.random() * 0.8);
                f.vy = 0.35 + Math.random() * 0.45;
                f.bounces += 1;
                f.lastCollider = box.el;
                spawnSpill(f.x, box.top, dir);
                break;
              }

              if (resting.length < MAX_RESTING && Math.random() < settleChance) {
                // Settle softly onto the navbar, card, or letter top
                const topPad = isLetter
                  ? box.el.getBoundingClientRect().height * box.topRatio
                  : -1.5;
                resting.push({
                  el: box.el,
                  kind: box.kind,
                  offsetX: f.x - box.left,
                  offsetY: topPad + (Math.random() - 0.5) * 1.6,
                  slideDir: Math.random() < 0.5 ? -1 : 1,
                  x: f.x,
                  y: box.top,
                  r: Math.min(f.radius, isLetter ? 2.2 : 2.6),
                  opacity: isLetter ? 0.85 : 0.94,
                  life: 1,
                  decay: isLetter ? 0.0028 : 0.0011,
                });
                if (isLetter) triggerLetterReaction(box.el);
                spawnSparkles(f.x, box.top, 2);
                flakes[i] = spawnFlake(false);
                break;
              } else {
                // Bounce & scatter off the letter or surface edge!
                f.y = box.top - 1;
                f.vy = -(Math.abs(f.vy) * (isLetter ? 0.52 : 0.4) + 0.45);
                const centerBias =
                  (f.x - (box.left + box.width * 0.5)) / Math.max(box.width, 16);
                f.vx += centerBias * 1.15 + (Math.random() - 0.5) * 1.3;
                f.bounces += 1;
                f.lastCollider = box.el;

                spawnSparkles(f.x, box.top, isLetter ? 3 : 2);
                if (isLetter) triggerLetterReaction(box.el);
                break;
              }
            }
          }
        }

        // Respawn when out of bounds
        if (f.y > height + 16 || f.x < -30 || f.x > width + 30) {
          flakes[i] = spawnFlake(false);
          continue;
        }

        // Render flake
        if (f.isCrystal) {
          drawCrystal(f.x, f.y, f.radius, f.rotation, f.opacity);
        } else {
          ctx.fillStyle = `rgba(248, 250, 255, ${f.opacity})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Update & render bounce frost sparkles
      for (let i = sparkles.length - 1; i >= 0; i -= 1) {
        const s = sparkles[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.07;
        s.life -= s.decay;

        if (s.life <= 0) {
          sparkles.splice(i, 1);
          continue;
        }

        ctx.fillStyle = `rgba(224, 242, 254, ${s.life * 0.9})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (scrollRaf !== null) cancelAnimationFrame(scrollRaf);
      window.clearInterval(colliderTimer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", scheduleColliderRefresh);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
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

      {/* Subtle holiday snow toggle pill in bottom-left */}
      <button
        type="button"
        onClick={toggleSnow}
        aria-label={enabled ? "Disable snow animation" : "Enable snow animation"}
        title={enabled ? "Turn off snow" : "Turn on snow"}
        className="fixed bottom-6 left-5 z-40 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#121216]/80 px-3 py-2 font-outfit text-xs text-neutral-300 shadow-[0_12px_32px_rgba(0,0,0,0.5)] backdrop-blur-xl transition hover:border-white/25 hover:text-white"
      >
        {enabled ? (
          <SnowflakeIcon className="h-3.5 w-3.5 text-sky-200" />
        ) : (
          <SnowflakeOffIcon className="h-3.5 w-3.5 text-neutral-500" />
        )}
        <span className="hidden sm:inline">{enabled ? "Snow on" : "Snow off"}</span>
      </button>
    </>
  );
}
