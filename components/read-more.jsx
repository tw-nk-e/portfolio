'use client';

import { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import styles from './read-more.module.css';

/**
 * "Voir plus" disclosure: shows the top of its content, faded out, with a
 * button below that unfolds the rest. Adapted from cnippet's read-more card
 * (https://21st.dev/@cnippet-dev/components/cnippet-collapsible/read-more),
 * built on Base UI's Collapsible, here without Base UI, Tailwind or lucide.
 *
 * The full content is always in the HTML; collapsing only clips it. Search
 * engines, the Pagefind index and screen readers get all of it, and the static
 * export is rendered collapsed already, so nothing moves when React hydrates.
 * (The upstream demo swaps a truncated string for the full text instead, which
 * keeps the rest out of the page until someone clicks.)
 *
 * The height animation uses the Web Animations API on `max-height`: measure,
 * toggle, measure again, animate between the two. That is what Base UI does
 * with its --collapsible-panel-height variable. CSS alone can only transition
 * to `auto` in Chromium (`interpolate-size`).
 *
 * - `className` goes on the panel, the direct parent of `children`, so the
 *   caller's `.x > *` rules keep matching
 */

const DURATION = 300; // ms, same as the fade and chevron transitions in the CSS
const EASING = 'cubic-bezier(0.2, 0.8, 0.2, 1)';

export function ReadMore({ children, className }) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef(null);
  const animationRef = useRef(null);
  const id = useId();

  function toggle() {
    const panel = panelRef.current;
    const closing = open;
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    // Measured before cancelling: mid-animation this is the height on screen,
    // so a second click reverses from where the first one got to.
    const from = panel.getBoundingClientRect().height;
    animationRef.current?.cancel();
    flushSync(() => setOpen(!open));
    const { height: to, top } = panel.getBoundingClientRect();

    // Collapsing from the bottom of a long section would leave the reader a
    // screenful below it, in the next position: bring its top back into view.
    if (
      closing &&
      top < Number.parseFloat(getComputedStyle(panel).scrollMarginTop)
    ) {
      panel.scrollIntoView({
        block: 'start',
        behavior: reduceMotion ? 'auto' : 'smooth',
      });
    }

    if (!reduceMotion) {
      animationRef.current = panel.animate(
        { maxHeight: [`${from}px`, `${to}px`] },
        { duration: DURATION, easing: EASING }
      );
    }
  }

  return (
    <div className={styles.root}>
      <div
        ref={panelRef}
        id={id}
        className={className ? `${styles.panel} ${className}` : styles.panel}
        data-open={open ? '' : undefined}
        // Tabbing onto a link in the clipped part would put focus out of sight.
        onFocus={open ? undefined : toggle}
      >
        {children}
      </div>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={id}
        onClick={toggle}
        data-pagefind-ignore="all"
      >
        {open ? 'Voir moins' : 'Voir plus'}
        <svg
          className={styles.chevron}
          viewBox="0 0 16 16"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M4 6l4 4 4-4" />
        </svg>
      </button>
    </div>
  );
}
