import nextra from 'nextra';

// Nextra turns the MDX files into pages.
const withNextra = nextra({
  // Pagefind search. Nextra only marks up the HTML here (`data-pagefind-body`
  // on <main>); the index itself is built by the `postbuild` script.
  // `codeblocks: false` tags every <pre> with `data-pagefind-ignore` so code
  // samples never pollute the results.
  search: { codeblocks: false },
});

// Sub-path the site is served from. The GitHub Actions workflow sets it from
// actions/configure-pages, so it is never hardcoded:
// - Project site (<user>.github.io/<repo>) -> "/<repo>"
// - User site (repo named <user>.github.io) or custom domain -> empty
// Unset locally: `npm run dev` and `npm run build` serve from the root.
const basePath = process.env.PAGES_BASE_PATH || '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export', // Generates a 100% static site in the `out/` folder.
  images: {
    unoptimized: true, // Mandatory with `output: export`.
  },
  basePath,
  // `basePath` prefixes the routes and the Next.js bundles, but NOT the files
  // served from `public/`: those URLs have to be prefixed by hand. Exposing the
  // value here inlines it at build time so the components can do it
  // (see components/site-logo.jsx, cert-card.jsx and marquee.jsx).
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  // Emits about/index.html instead of about.html. Not required on GitHub Pages
  // (it serves about.html at /about too), but gives each page one URL: /about/.
  trailingSlash: true,
};

export default withNextra(nextConfig);
