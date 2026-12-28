import { AccordionItem } from './bouncy-accordion';
import styles from './experience.module.css';

/**
 * Professional experience as a vertical timeline: a line down the left edge,
 * a dot and a card per position, and inside each card the position's
 * milestones, year by year.
 *
 *   <Experience>
 *     <Position title="..." company="..." start="2025-01">
 *       <Milestone year="2025">What was done that year.</Milestone>
 *     </Position>
 *   </Experience>
 *
 * Server components, rendered to static HTML at build time. The only script
 * is the bounce of a `collapsible` milestone (bouncy-accordion.jsx), and even
 * then the whole text is in the HTML. Real ordered lists and <time>
 * elements, so the chronology is there for screen readers, search engines
 * and the Pagefind index, not just drawn.
 *
 * Positions render their own <h2>, so they do not show in Nextra's table of
 * contents, which only knows the Markdown headings of the page.
 */

const monthYear = new Intl.DateTimeFormat('fr-FR', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC', // the build machine's time zone must not shift the month
});

/** '2025-01' -> 'janv. 2025', '2025' -> '2025'. */
function formatDate(iso) {
  const [year, month] = String(iso).split('-').map(Number);
  return month
    ? monthYear.format(new Date(Date.UTC(year, month - 1)))
    : String(year);
}

/**
 * `role="list"`: Safari drops the list semantics of a list styled with
 * `list-style: none`, and with them the "list, 2 items" announcement.
 */
export function Experience({ children }) {
  return (
    <ol className={styles.timeline} role="list">
      {children}
    </ol>
  );
}

/** Decorative icons (Lucide, ISC licence), inlined to avoid a dependency. */
function Icon({ children }) {
  return (
    <svg
      className={styles.icon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const BuildingIcon = () => (
  <Icon>
    <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
    <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
    <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
    <path d="M10 6h4M10 10h4M10 14h4M10 18h4" />
  </Icon>
);

const CalendarIcon = () => (
  <Icon>
    <path d="M8 2v4M16 2v4M3 10h18" />
    <rect x="3" y="4" width="18" height="18" rx="2" />
  </Icon>
);

/**
 * - `title`   job title, rendered as the <h2>
 * - `company` optional
 * - `start`   'YYYY-MM' (or 'YYYY')
 * - `end`     same format; leave it out for the current position, which then
 *             reads "aujourd'hui" and gets a filled dot
 */
export function Position({ title, company, start, end, children }) {
  return (
    <li className={styles.position} data-current={end ? undefined : ''}>
      <div className={styles.card}>
        <header className={styles.header}>
          <h2 className={styles.title}>{title}</h2>
          {company && (
            <p className={styles.company}>
              <BuildingIcon />
              {company}
            </p>
          )}
          <p className={styles.period}>
            <CalendarIcon />
            <span>
              <time dateTime={start}>{formatDate(start)}</time>
              {' – '}
              {end ? (
                <time dateTime={end}>{formatDate(end)}</time>
              ) : (
                "aujourd'hui"
              )}
            </span>
          </p>
        </header>
        {children && (
          <ol className={styles.milestones} role="list">
            {children}
          </ol>
        )}
      </div>
    </li>
  );
}

/**
 * One year of a position. Its content is plain MDX: text, lists, links.
 *
 * - `year`
 * - `collapsible` for a long year: only the year shows, in a row that unfolds
 *   on a click
 */
export function Milestone({ year, collapsible = false, children }) {
  const label = (
    <time className={styles.year} dateTime={String(year)}>
      {year}
    </time>
  );

  if (collapsible) {
    return (
      <AccordionItem title={label} className={styles.body}>
        {children}
      </AccordionItem>
    );
  }

  return (
    <li className={styles.milestone}>
      {label}
      <div className={styles.body}>{children}</div>
    </li>
  );
}
