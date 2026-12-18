// `public/` files and the App Router icons are served from the site sub-path
// (/<repo>/icon.svg), but Next does not prefix the URLs we write ourselves.
// NEXT_PUBLIC_BASE_PATH is the value next.config.mjs passes to Next as
// `basePath`; empty on a user site and in `next dev`.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

/**
 * Site logo: app/icon.svg, the file Next also serves as the favicon, so
 * replacing that one file rebrands the tab, the navbar and the footer.
 *
 * Decorative (`alt=""`): it always sits next to the site name, which a screen
 * reader would otherwise announce twice.
 *
 * @param {{ size?: number, className?: string }} props  size in px (square)
 */
export function SiteLogo({ size = 24, className }) {
  return (
    <img
      className={className}
      src={`${basePath}/icon.svg`}
      alt=""
      width={size}
      height={size}
      style={{ flexShrink: 0 }}
    />
  );
}
