import { Layout, Navbar } from 'nextra-theme-docs';
import { Head, Search } from 'nextra/components';
import { getPageMap } from 'nextra/page-map';
import { SiteFooter } from '../components/site-footer';
import { SiteLogo } from '../components/site-logo';
import { SpaceBackdrop } from '../components/space-backdrop';
import { site } from '../site.config';
import 'nextra-theme-docs/style.css';
import './globals.css'; // After the theme, so these overrides win.

// Site-wide metadata (browser tab, SEO, social sharing).
export const metadata = {
  title: {
    default: site.name,
    template: `%s | ${site.owner}`,
  },
  description: site.description,
  // noindex/nofollow for every search engine while site.indexable is false.
  robots: { index: site.indexable, follow: site.indexable },
};

// Navbar logo. `logo` accepts any JSX: icon + short name.
const logo = (
  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
    <SiteLogo size={24} />
    <b>{site.shortName}</b>
  </span>
);

// Top navigation bar.
const navbar = <Navbar logo={logo} projectLink={site.repository} />;

// Search bar (Pagefind). Only the wording is customised here — the index is
// loaded at runtime from /_pagefind/, produced by the `postbuild` script.
const search = <Search {...site.search} />;

// Page footer. Content and styling live in components/site-footer.jsx.
const footer = <SiteFooter owner={site.owner} />;

export default async function RootLayout({ children }) {
  return (
    // Dark theme, forced (see `nextThemes` below). The class is also written
    // here so the very first paint is dark, even before or without the theme
    // script.
    <html
      lang={site.lang}
      dir="ltr"
      className="dark"
      style={{ colorScheme: 'dark' }}
      suppressHydrationWarning
    >
      {/*
        The space backdrop's colour, set once for everything Nextra paints from
        `--nextra-bg`: <html>, the frosted navbar, the mobile menu, and the
        browser's `theme-color`. Both entries on purpose: `light` still sets the
        theme-color for visitors whose OS is in light mode.
      */}
      <Head backgroundColor={{ dark: '#03060f', light: '#03060f' }} />
      <body>
        {/* Animated star field, behind everything, on every page. */}
        <SpaceBackdrop />
        <Layout
          // https://nextra.site/docs/docs-theme/built-ins/layout
          // Dark only: the backdrop is built for it. Also hides the theme
          // switch.
          darkMode={false}
          nextThemes={{ forcedTheme: 'dark' }}
          navbar={navbar}
          footer={footer}
          search={search}
          pageMap={await getPageMap()}
          // Only read by the edit and feedback links, both off below. Kept so
          // they target this repo, not Nextra's own, if turned back on.
          docsRepositoryBase={`${site.repository}/tree/main`}
          sidebar={{ defaultMenuCollapseLevel: 1, toggleButton: true }}
          feedback={{ content: null }}
          editLink={null}
          copyPageButton={false}
          navigation={{ prev: false, next: false }}
        >
          {children}
        </Layout>
      </body>
    </html>
  );
}
