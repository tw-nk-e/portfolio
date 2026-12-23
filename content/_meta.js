// Navigation order and labels (sidebar + navbar).
// Key = .mdx filename or folder name (without extension). Value = the label,
// or an object (`title`, `display`, `type`, `theme`).
// https://nextra.site/docs/file-conventions/meta-file
export default {
  // Home stays served at `/` but is hidden from the sidebar: the navbar logo
  // already links back to it. `breadcrumb: false` avoids repeating the title
  // right above the `# h1`.
  index: {
    display: 'hidden',
    // `pagination: false`: `display: 'hidden'` shifts the navigation index, so
    // "next page" would point to Experience instead of About.
    theme: { toc: false, sidebar: false, breadcrumb: false, pagination: false },
  },
  about: {
    // display: 'hidden',
    title: 'PROFILE',
    theme: { toc: false, breadcrumb: false },
    type: 'page',
  },
  work: {
    // display: 'hidden',
    title: 'EXPÉRIENCE',
    theme: { toc: false, breadcrumb: false },
    type: 'page',
  },
  certification: {
    // display: 'hidden',
    title: 'CERTIFICATION',
    theme: { toc: false, breadcrumb: false },
    type: 'page',
  },
};
