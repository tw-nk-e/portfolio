import Image from 'next/image';
import styles from './image-right.module.css';

/**
 * An image floated to the right of the text that follows it, which wraps
 * around it. On a narrow screen it stops floating and sits centred above the
 * text instead: beside a phone-width column it would leave the text only a
 * sliver.
 *
 * `src` is a static import, not a path string:
 *
 *   import photo from '../public/img/photo.jpg'
 *   <ImageRight src={photo} alt="..." />
 *
 * Next then reads the file's real width and height at build time, so the
 * browser reserves the right box before the image arrives (no layout shift),
 * and it adds the GitHub Pages sub-path to the URL by itself — the `asset()`
 * helper of cert-card.jsx is not needed here.
 *
 * Whatever follows wraps around the image, headings included. To keep only
 * some of it beside the image and start the rest below, put it inside:
 *
 *   <ImageRight src={photo} alt="...">Beside the image.</ImageRight>
 *
 * - `alt`      required; `""` for a purely decorative image
 * - `width`    displayed width in px, defaults to 240; the height follows the
 *              image's own proportions
 * - `priority` for an image seen without scrolling: fetched first and right
 *              away. Otherwise Next loads it lazily, once the page is laid out,
 *              which delays the Largest Contentful Paint when it is the
 *              largest thing on screen.
 * - `children` optional, what sits beside the image
 */
export function ImageRight({
  src,
  alt,
  width = 240,
  priority = false,
  children,
}) {
  const image = (
    <Image
      src={src}
      alt={alt}
      priority={priority}
      className={styles.image}
      style={{ '--image-width': `${width}px` }}
    />
  );

  if (!children) return image;

  return (
    <div className={styles.beside}>
      {image}
      {children}
    </div>
  );
}
