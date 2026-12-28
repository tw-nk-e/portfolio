'use client';

import { useRef } from 'react';
import styles from './bouncy-accordion.module.css';

/**
 * Accordion row that unfolds with a weighted bounce: the rows sit joined in one
 * block, and the one that opens detaches from its neighbours. The animation is
 * the one of beUI's Bouncy Accordion
 * (https://beui.dev/components/motion/bouncy-accordion), here without Motion,
 * Tailwind or lucide: about 67 KB of gzipped script for the same curves.
 *
 *   <ol>
 *     <AccordionItem title="2025">...</AccordionItem>
 *     <AccordionItem title="2024">...</AccordionItem>
 *   </ol>
 *
 * A native <details>: the content is in the static HTML, closed, so nothing
 * moves when React hydrates, search engines and Pagefind read all of it, and
 * the rows still open, without the bounce, if the script fails.
 *
 * Unlike beUI's, opening a row leaves the others open. With sections several
 * screens long, closing the one above would pull the row just clicked out of
 * sight.
 *
 * Only the height is animated from here, because CSS cannot transition to
 * `auto` in every browser. The gaps, corners and chevron are plain transitions
 * in the CSS. Nothing runs between two clicks.
 *
 * - `title`     what the closed row shows, before the chevron
 * - `className` goes on the direct parent of `children`, so the caller's
 *               `.x > *` rules match
 */

// beUI's springs. `bounce` runs from 0 (none) to 1, `duration` is in seconds.
const OPEN = { duration: 0.58, bounce: 0.32 };
const CLOSE = { duration: 0.55, bounce: 0.38 };
const FADE = { duration: 180, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' };

/**
 * How far past its final height a row may swing, in px. A spring overshoots in
 * proportion to the distance: 5 px on beUI's short texts, but over 100 px on a
 * year of experience. Past this limit the bounce is damped to fit.
 */
const MAX_OVERSHOOT = 8;

/** Heights from `from` to `to` along a spring, one per frame at 60 fps. */
function springHeights(from, to, { duration, bounce }) {
  // Damping ratio at which the overshoot is exactly MAX_OVERSHOOT.
  const limit = Math.log(
    Math.min(MAX_OVERSHOOT / Math.max(Math.abs(to - from), 1), 0.99)
  );
  const damping = Math.max(1 - bounce, -limit / Math.hypot(Math.PI, limit));

  // Same resolution as Motion: settled to 0.1% when `duration` is over.
  const root = Math.sqrt(1 - damping ** 2);
  const decay = Math.log(damping / root / 0.001) / duration;
  const frequency = (decay * root) / damping;

  const frames = Math.round(duration * 60);
  return Array.from({ length: frames + 1 }, (_, i) => {
    if (i === frames) return `${to}px`;
    const t = (i / frames) * duration;
    const left =
      Math.exp(-decay * t) *
      (Math.cos(frequency * t) + (damping / root) * Math.sin(frequency * t));
    return `${to + (from - to) * left}px`;
  });
}

export function AccordionItem({ title, className, children }) {
  const rowRef = useRef(null);
  const contentRef = useRef(null);
  const animationsRef = useRef([]);

  function toggle(event) {
    // The browser then toggles <details> itself, at once.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    event.preventDefault();

    const row = rowRef.current;
    const content = contentRef.current;
    const opening = !row.open || row.hasAttribute('data-closing');

    // Measured before cancelling: mid-animation these are the values on screen,
    // so a second click reverses from where the first one got to.
    const from = row.getBoundingClientRect().height;
    const opacity = animationsRef.current.length
      ? getComputedStyle(content).opacity
      : Number(!opening);
    for (const animation of animationsRef.current) animation.cancel();

    // `open` has to outlast the closing animation, or the content would vanish
    // on the click. `data-closing` tells the CSS that the row is on its way.
    row.open = true;
    row.toggleAttribute('data-closing', !opening);
    const to = opening
      ? row.getBoundingClientRect().height
      : event.currentTarget.getBoundingClientRect().height;

    const spring = opening ? OPEN : CLOSE;
    const height = row.animate(
      { height: springHeights(from, to, spring) },
      { duration: spring.duration * 1000 }
    );
    const fade = content.animate(
      { opacity: [opacity, Number(opening)] },
      { ...FADE, fill: 'forwards' }
    );
    animationsRef.current = [height, fade];

    // Not called for a cancelled animation.
    height.onfinish = () => {
      if (!opening) {
        row.open = false;
        row.removeAttribute('data-closing');
      }
      fade.cancel();
      animationsRef.current = [];
    };
  }

  return (
    <li className={styles.item}>
      <details ref={rowRef} className={styles.row}>
        <summary className={styles.trigger} onClick={toggle}>
          <span className={styles.title}>{title}</span>
          <svg
            className={styles.chevron}
            viewBox="0 0 16 16"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M4 6l4 4 4-4" />
          </svg>
        </summary>
        <div ref={contentRef} className={styles.content}>
          <div className={className}>{children}</div>
        </div>
      </details>
    </li>
  );
}
