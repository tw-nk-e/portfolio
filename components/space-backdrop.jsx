'use client';

/*!
 * Adapted from the background of "Space Login" by naturaldoc on 21st.dev:
 * https://21st.dev/@naturaldoc/components/space-login
 *
 * MIT License
 *
 * Copyright (c) naturaldoc
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

import { useEffect, useRef } from 'react';
import { isIdle, onIdleChange } from './idle';
import styles from './space-backdrop.module.css';

/**
 * Deep-space backdrop: a twinkling star field with mouse parallax and shooting
 * stars, over the glow of a planet's horizon.
 *
 * Rendered once, from app/layout.jsx, behind every page. Living in the layout,
 * it survives client-side navigation: the sky carries on from page to page
 * instead of restarting. The layout also forces the dark theme, which this
 * needs — the light theme's dark text would be unreadable on it.
 *
 * Only the background is ported: no astronaut, no login form, and none of the
 * original's dependencies (framer-motion, lucide-react, clsx, tailwind-merge,
 * Tailwind). The star field needs nothing but a <canvas>, the horizon nothing
 * but CSS. Every animation is kept, with the original values.
 *
 * What changed from the original, and why:
 * - Time-based, not frame-based. Upstream advances one step per frame, so on a
 *   120 Hz screen the stars twinkle and the shooting stars fly twice as fast.
 *   The rates below are still "per 60 fps frame", scaled by the time that
 *   actually elapsed.
 * - Sharp on high-density screens: the canvas is sized in device pixels, capped
 *   at 2x (beyond that the cost keeps growing and the eye no longer tells).
 * - Stable on resize. Positions are stored as fractions of the canvas, and a
 *   resize only adds or drops stars to keep the density. Upstream re-rolls the
 *   whole sky on every `resize`.
 * - Idle when unseen. The loop stops while the backdrop is hidden (forced
 *   colours mode, see the CSS), and the browser already pauses it in a
 *   background tab. It also stops once nobody has touched the page for five
 *   minutes (see idle.js), and the next input resumes it where it left off.
 * - 30 fps while only the twinkle moves. Every frame costs the GPU a repaint
 *   of the whole canvas, and at 30 fps a star's opacity still changes by 0.02
 *   at most from one frame to the next: no eye tells it from 60. Shooting
 *   stars and the parallax, which would show the difference, get every frame
 *   the screen offers.
 * - `prefers-reduced-motion`: one still frame, no parallax, no shooting star.
 * - Parallax follows a mouse or a pen only. On touch it would jolt the sky on
 *   every tap.
 * - Shooting stars are drawn at their own opacity. Upstream leaves
 *   `globalAlpha` at the last star's value, so they came out randomly dimmed.
 *
 * Purely decorative, so hidden from assistive technology.
 */

// Upstream values. Rates are per 60 fps frame.
const STAR_AREA = 3200; // one star per 3200 CSS px²
const STAR_COLORS = ['#ffffff', '#e0f2fe', '#fdf4ff', '#fbcfe8', '#bae6fd'];
const SPARKLE_RATIO = 0.08; // share of four-pointed "sparkle" stars
const TWINKLE_AMPLITUDE = 0.35;
const MIN_ALPHA = 0.1;
const PARALLAX = 0.03; // offset per px of pointer distance from the centre
const PARALLAX_DEPTH = 0.8; // × star size: bigger stars feel closer, move more
const PARALLAX_EASING = 0.05; // share of the remaining gap closed each frame
const SHOOTING_CHANCE = 0.012; // per frame
const SHOOTING_MAX = 2; // on screen at once
const SHOOTING_FADE = 0.015; // life lost per frame, out of 1
const SHOOTING_MARGIN = 100; // px past the edge before one is dropped

const FRAME_MS = 1000 / 60;
const CALM_FRAME_MS = 1000 / 30; // while only the twinkle moves, see loop()
const FRAME_SLACK = 1; // ms: rAF timestamps jitter a little around the vsync
const SETTLED = 0.05; // px of parallax left to ease: below that, it is still
const MAX_STEP = 3; // frames: caps the catch-up after a stall
const MAX_DPR = 2;
const TAU = Math.PI * 2;

/** `phase` offsets the twinkle so that no two stars pulse in step. */
function createStar(phase) {
  const sparkle = Math.random() < SPARKLE_RATIO;
  return {
    x: Math.random(), // fractions of the canvas, see resize()
    y: Math.random(),
    size: sparkle ? Math.random() * 1.8 + 1.2 : Math.random() * 1.3 + 0.5,
    alpha: sparkle ? 0.6 + Math.random() * 0.4 : 0.2 + Math.random() * 0.7,
    twinkle: 0.008 + Math.random() * 0.02,
    color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
    sparkle,
    phase,
  };
}

/** Starts in the upper half, heading down and right at roughly 45°. */
function createShootingStar(width, height) {
  const angle = Math.PI / 4 + (Math.random() * 0.2 - 0.1);
  const speed = Math.random() * 9 + 7;
  const length = Math.random() * 80 + 40;
  return {
    x: Math.random() * width,
    y: Math.random() * height * 0.5,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    tailX: Math.cos(angle) * length,
    tailY: Math.sin(angle) * length,
    life: 1,
  };
}

/** Four-pointed star outline, `r` from the centre to each tip. */
function traceSparkle(ctx, x, y, r) {
  const waist = r * 0.25;
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + waist, y - waist);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x + waist, y + waist);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - waist, y + waist);
  ctx.lineTo(x - r, y);
  ctx.lineTo(x - waist, y - waist);
  ctx.closePath();
}

export function SpaceBackdrop() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    let width = 0; // CSS px; 0 while hidden
    let height = 0;
    let stars = [];
    let shootingStars = [];
    let time = 0; // in 60 fps frames
    let pointer = { x: 0, y: 0 }; // where the parallax is heading
    let offset = { x: 0, y: 0 }; // where it is, eased towards `pointer`
    let visible = false;
    let idle = isIdle(); // nobody at the page for a while, see idle.js
    let frameId = 0;
    let lastTime = 0;

    function draw() {
      if (!width) return;
      ctx.clearRect(0, 0, width, height);

      for (const star of stars) {
        const alpha =
          star.alpha +
          Math.sin(time * star.twinkle + star.phase) * TWINKLE_AMPLITUDE;
        const depth = star.size * PARALLAX_DEPTH;
        const x = star.x * width + offset.x * depth;
        const y = star.y * height + offset.y * depth;

        ctx.globalAlpha = Math.min(1, Math.max(MIN_ALPHA, alpha));
        ctx.fillStyle = star.color;
        ctx.beginPath();
        if (star.sparkle) {
          traceSparkle(ctx, x, y, star.size * 2.2);
          ctx.fill();
          // Bright core. A separate fill: in the same path, an arc wound the
          // other way would punch a hole through the star instead.
          ctx.beginPath();
          ctx.arc(x, y, star.size * 0.8, 0, TAU);
        } else {
          ctx.arc(x, y, star.size, 0, TAU);
        }
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.lineWidth = 1.4;
      for (const s of shootingStars) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${s.life * 0.8})`;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.tailX, s.y - s.tailY);
        ctx.stroke();
      }
    }

    /** Advances everything by `frames` (a fraction of 60 fps frames). */
    function step(frames) {
      time += frames;

      const ease = 1 - (1 - PARALLAX_EASING) ** frames;
      offset.x += (pointer.x - offset.x) * ease;
      offset.y += (pointer.y - offset.y) * ease;

      if (
        shootingStars.length < SHOOTING_MAX &&
        Math.random() < 1 - (1 - SHOOTING_CHANCE) ** frames
      ) {
        shootingStars.push(createShootingStar(width, height));
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const s = shootingStars[i];
        s.x += s.vx * frames;
        s.y += s.vy * frames;
        s.life -= SHOOTING_FADE * frames;
        if (
          s.life <= 0 ||
          s.x > width + SHOOTING_MARGIN ||
          s.y > height + SHOOTING_MARGIN
        ) {
          shootingStars.splice(i, 1);
        }
      }
    }

    /** Nothing moving but the twinkle, which looks the same at 30 fps. */
    function isCalm() {
      return (
        !shootingStars.length &&
        Math.abs(pointer.x - offset.x) < SETTLED &&
        Math.abs(pointer.y - offset.y) < SETTLED
      );
    }

    function loop(now) {
      frameId = requestAnimationFrame(loop);
      // Calm: skip this vsync if the last frame is too recent. Everything is
      // time-based, so skipping changes the cadence, never the speed.
      if (isCalm() && now - lastTime < CALM_FRAME_MS - FRAME_SLACK) return;
      // rAF's timestamp can sit a hair before the performance.now() taken in
      // start(), hence the floor at 0.
      const elapsed = Math.max(0, (now - lastTime) / FRAME_MS);
      lastTime = now;
      step(Math.min(elapsed, MAX_STEP));
      draw();
    }

    function start() {
      if (frameId || idle || !visible || !width || reducedMotion.matches) {
        return;
      }
      lastTime = performance.now();
      frameId = requestAnimationFrame(loop);
    }

    function stop() {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }

    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;

      // Resizing the bitmap also clears it, so redraw straight after.
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.floor((width * height) / STAR_AREA);
      while (stars.length < count) stars.push(createStar(stars.length));
      stars.length = count;

      draw();
      canvas.dataset.ready = ''; // fades the canvas in, see the CSS
      start();
    }

    function onPointerMove(event) {
      if (event.pointerType === 'touch') return;
      pointer.x = (event.clientX - width / 2) * PARALLAX;
      pointer.y = (event.clientY - height / 2) * PARALLAX;
    }

    function onMotionChange() {
      if (reducedMotion.matches) {
        stop();
        shootingStars = [];
        offset = { x: 0, y: 0 };
        draw();
      } else {
        start();
      }
    }

    // Both fire once as soon as they observe, which runs the first resize.
    const sizing = new ResizeObserver(resize);
    // A `display: none` element never intersects: this is what pauses the
    // loop while forced colours mode hides the backdrop.
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });

    sizing.observe(canvas);
    visibility.observe(canvas);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    reducedMotion.addEventListener('change', onMotionChange);
    // Nobody at the page: the sky freezes on its last frame. On their return
    // it carries on from there, start() resetting the clock.
    const offIdle = onIdleChange((value) => {
      idle = value;
      if (idle) stop();
      else start();
    });

    return () => {
      stop();
      sizing.disconnect();
      visibility.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      reducedMotion.removeEventListener('change', onMotionChange);
      offIdle();
    };
  }, []);

  return (
    <div className={styles.backdrop} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.stars} />
      <div className={styles.horizon}>
        <div className={styles.glow} />
        <div className={styles.haze} />
      </div>
    </div>
  );
}
