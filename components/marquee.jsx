'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './marquee.module.css';

// `public/` files are served from the site sub-path, see next.config.mjs.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

/**
 * Endless scrolling line of labels, each with an optional logo. Same look and
 * options as Prequel UI's marquee
 * (https://prequeluianimate.terravidhal.me/r/marquee.json), without Motion or
 * Tailwind.
 *
 *   <Marquee items={['Terraform', 'Python']} />
 *   <Marquee
 *     items={[{ label: 'Python', image: '/img/skills/python.svg' }]}
 *   />
 *
 * Upstream moves the line from a script, on every frame. Here it is one CSS
 * `transform` animation, which needs no layout or repaint. It holds while it is
 * off screen, and once nobody has touched the page for five minutes
 * (app/globals.css, see idle.js).
 *
 * The order is shuffled on every visit, after hydration: shuffled while
 * rendering, the server and the browser would disagree on it. The line stays
 * transparent until then, so nobody sees the labels swap places.
 *
 * Screen readers, crawlers and Pagefind get the list once, still and in the
 * order it was written. Visitors who ask their system for reduced motion see
 * it that way too, wrapped over several lines.
 *
 * - `items`        strings, or { label, image } with a path from `public/`
 * - `speed`        px per second
 * - `gap`          px between two labels
 * - `reverse`      scroll to the right
 * - `pauseOnHover` hold while the pointer is over the line
 * - `fade`         fade both edges out
 */
export function Marquee({
  items,
  speed = 42,
  gap = 32,
  reverse = false,
  pauseOnHover = false,
  fade = true,
}) {
  const rootRef = useRef(null);
  const setRef = useRef(null);
  const [order, setOrder] = useState(null); // indexes in `items`

  useEffect(() => {
    const indexes = Array.from({ length: items.length }, (_, i) => i);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Fisher-Yates: every order is equally likely.
      for (let i = indexes.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [indexes[i], indexes[j]] = [indexes[j], indexes[i]];
      }
    }
    setOrder(indexes);
  }, [items.length]);

  useEffect(() => {
    const root = rootRef.current;
    const set = setRef.current;

    // The time one set takes to scroll by, from its real width.
    const size = new ResizeObserver(() => {
      root.style.setProperty('--duration', `${set.offsetWidth / speed}s`);
    });
    size.observe(set);

    const visibility = new IntersectionObserver((entries) => {
      root.toggleAttribute('data-offscreen', !entries.at(-1).isIntersecting);
    });
    visibility.observe(root);

    return () => {
      size.disconnect();
      visibility.disconnect();
    };
  }, [speed]);

  const entries = items.map((item) =>
    typeof item === 'string' ? { label: item } : item
  );
  // While editing the list, `order` is one render behind it.
  const shuffled =
    order?.length === entries.length
      ? order.map((index) => entries[index])
      : entries;

  const content = shuffled.map(({ label, image }) => (
    <span key={label} className={styles.item}>
      {image && (
        // Not next/image: nothing to resize in an SVG, and less script.
        <img
          className={styles.image}
          src={basePath + image}
          alt=""
          width={20}
          height={20}
          decoding="async"
        />
      )}
      {label}
    </span>
  ));

  return (
    <>
      <ul className={styles.srOnly}>
        {entries.map(({ label }) => (
          <li key={label}>{label}</li>
        ))}
      </ul>
      <div
        ref={rootRef}
        className={styles.marquee}
        style={{ '--gap': `${gap}px` }}
        data-ready={order ? '' : undefined}
        data-reverse={reverse ? '' : undefined}
        data-pause-on-hover={pauseOnHover ? '' : undefined}
        data-fade={fade ? '' : undefined}
        data-pagefind-ignore="all"
        aria-hidden="true"
      >
        {/* Twice the same set: when the first has scrolled out, the second is
            exactly where it started. */}
        <div className={styles.track}>
          <div ref={setRef} className={styles.set}>
            {content}
          </div>
          <div className={`${styles.set} ${styles.copy}`}>{content}</div>
        </div>
      </div>
    </>
  );
}
