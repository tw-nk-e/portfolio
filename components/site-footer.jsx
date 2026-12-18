import { Footer } from 'nextra-theme-docs';
import { SiteLogo } from './site-logo';
import styles from './site-footer.module.css';

/**
 * Site footer: logo, copyright, attribution on a single pipe-separated row.
 * `owner` comes from site.config.js (passed by app/layout.jsx).
 *
 * Wraps the theme's <Footer> rather than replacing it, so the surrounding
 * chrome (background band, separator, safe-area padding) stays the theme's job.
 * The single full-width child is what pins the content to the left: the theme
 * puts `justify-center` on the <footer> itself, and filling the row leaves it
 * nothing to centre — no specificity fight with its utility classes.
 */
export function SiteFooter({ owner }) {
  return (
    <Footer className={styles.footer}>
      <div className={styles.inner}>
        <SiteLogo size={18} className={styles.logo} />
        {/* Punctuation, not content — kept out of the accessibility tree. */}
        <span className={styles.separator} aria-hidden="true">
          |
        </span>
        <span>
          © {new Date().getFullYear()} {owner}
        </span>
        <span className={styles.separator} aria-hidden="true">
          |
        </span>
        <span className={styles.muted}>Built with Nextra ❤️</span>
      </div>
    </Footer>
  );
}
