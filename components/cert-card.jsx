import Image from 'next/image';
import styles from './cert-card.module.css';

// `public/` assets are served from the site sub-path (/<repo>/img/...) but Next
// does not add it to the URLs we write ourselves, so do it here.
// Empty on a user site and in `next dev`.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
const asset = (path) => (path.startsWith('/') ? basePath + path : path);

// Formats an ISO date ('2029-10-10') as 'Oct 2029'. In UTC, like the parse,
// so the build machine's time zone cannot shift it to the previous month.
function formatExpiry(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

// Pill label and extra card class, per status.
const STATUS = {
  active: { label: 'Active', pill: styles.pillActive },
  expired: {
    label: 'Expired',
    pill: styles.pillExpired,
    card: styles.isExpired,
  },
  soon: { label: 'Coming soon', pill: styles.pillSoon, card: styles.isSoon },
};

// Evaluated at build time: the site is static, so an expiry flips to
// "Expired" with the first build after that date.
function statusOf(cert, now) {
  if (cert.comingSoon) return 'soon';
  if (!cert.expires) return null;
  return new Date(cert.expires) < now ? 'expired' : 'active';
}

/**
 * Grid of certification cards, styled like the experience timeline's cards.
 *
 * Item shape: { title, href, image, expires?, comingSoon? }
 *  - `comingSoon: true` -> faded badge + "Coming soon" pill (in preparation);
 *                          takes precedence over `expires`
 *  - `expires`, ISO 'YYYY-MM-DD':
 *      future -> "Active · until <month year>" pill
 *      past   -> dimmed badge + "Expired · since <month year>" pill
 *  - neither  -> no pill (a certification that never expires)
 */
export function Certifications({ items = [] }) {
  const now = new Date();

  return (
    <div className={styles.grid}>
      {items.map((cert, i) => {
        const status = STATUS[statusOf(cert, now)];

        return (
          <a
            // Not the title: a renewed certification appears twice under the
            // same name. The list never reorders, so the index is stable.
            key={i}
            href={cert.href}
            target="_blank"
            rel="noopener noreferrer"
            className={
              status?.card ? `${styles.card} ${status.card}` : styles.card
            }
          >
            {/*
              Empty alt: the title is spelled out right beside the badge, and
              a description would make screen readers announce it twice.
            */}
            <Image
              className={styles.badge}
              src={asset(cert.image)}
              alt=""
              width={72}
              height={72}
              unoptimized
            />
            <span className={styles.text}>
              <span className={styles.title}>{cert.title}</span>
              {status && (
                <span className={styles.status}>
                  <span className={`${styles.pill} ${status.pill}`}>
                    {status.label}
                  </span>
                  {status !== STATUS.soon && (
                    <span className={styles.date}>
                      {status === STATUS.expired ? 'since' : 'until'}{' '}
                      {formatExpiry(cert.expires)}
                    </span>
                  )}
                </span>
              )}
            </span>
          </a>
        );
      })}
    </div>
  );
}
