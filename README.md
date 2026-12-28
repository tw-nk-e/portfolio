# Portfolio

An interactive CV / portfolio written in **MDX**, rendered by
**[Nextra 4](https://nextra.site)** (built on Next.js), and deployed to
**GitHub Pages**.

The site is a **fully static export**: no server, no database, nothing to pay
for. Even the search ([Pagefind](https://pagefind.app)) runs entirely in the
browser. Adding a page means writing a Markdown file.

## Getting started

```bash
npm install     # install dependencies
npm run build   # required once: this is what builds the search index
npm run dev     # http://localhost:3000
```

Edit the files under `content/` — the page reloads on its own.

**The search index is a snapshot of the last build.** Editing an `.mdx` file
updates the page live, but not the search results: run `npm run build` again
to update them. With no build behind it, the search box shows its error
message (`search.errorText` in `site.config.js`); the rest of the site works
normally.

| Command                | What it does                                    |
| ---------------------- | ----------------------------------------------- |
| `npm run dev`          | Development server                              |
| `npm run build`        | Static build into `out/`, plus the search index |
| `npm run search:index` | Rebuilds the search index only                  |
| `npm run audit:ci`     | npm audit, fails on high or critical (as in CI) |

### Starting from scratch

If the build acts up, delete everything generated, then run the
[Getting started](#getting-started) commands again:

```bash
rm -rf .next node_modules out public/_pagefind .husky/_
```

## Reusing this project

Everything specific to this site lives in four places; the rest (`app/`,
`components/`, the config files) can be copied to another project unchanged.

| What                                  | Where                                                   |
| ------------------------------------- | ------------------------------------------------------- |
| Name, owner, links, language, wording | `site.config.js`                                        |
| Logo and favicons                     | `app/icon.svg`, `app/favicon.ico`, `app/apple-icon.png` |
| Pages and navigation                  | `content/`                                              |
| Images (photo, badges, skill logos)   | `public/img/`                                           |

Each component is documented in [docs/components.md](docs/components.md).

## Layout

```
.
├── .next/                       # generated: Next.js cache (npm run build / dev)
├── app
│   ├── [[...mdxPath]]
│   │   └── page.jsx             # maps URLs onto the MDX files
│   ├── apple-icon.png           # Apple touch icon (iOS home screen)
│   ├── favicon.ico              # favicon (.ico fallback)
│   ├── globals.css              # global styles, override the Nextra theme
│   ├── icon.svg                 # favicon, and the navbar and footer logo
│   └── layout.jsx               # global chrome (navbar, search, footer, metadata)
├── components/                  # in-house components, usable from MDX
├── content                      # one .mdx file = one page, one folder = one section
│   ├── _meta.js                 # navigation order and labels
│   ├── index.mdx                # home page (/)
│   └── *.mdx
├── docs/                        # project documentation
├── mdx-components.js            # which React components render the Markdown
├── next.config.mjs              # Next.js + Nextra config, static export
├── node_modules/                # generated: dependencies (npm install)
├── out/                         # generated: the site to deploy (npm run build)
├── package-lock.json            # generated: exact dependency versions, commit it (npm install)
├── package.json                 # dependencies and npm scripts
├── public/                      # static files, served as-is from /
│   └── _pagefind/               # generated: copy of the search index (npm run build)
└── site.config.js               # site name, owner, links, language, UI wording
```

## Writing a page

Create `content/my-page.mdx` and list it in `content/_meta.js`. That's the
whole procedure.

Every file opens with front matter:

```mdx
---
title: Shown in the browser tab
description: Summary used for SEO and link previews.
---
```

| Key                    | Purpose                                                 |
| ---------------------- | ------------------------------------------------------- |
| `title`                | Browser tab and SEO, as `<title> \| <owner>`            |
| `titleTemplate: false` | Shows `title` alone, with no `\| <owner>` suffix        |
| `description`          | Meta description (SEO, social previews)                 |
| `searchable: false`    | Keeps the page out of search. It stays reachable by URL |

Search results take their title from the page's first heading (`# ...`, or
the `<Hero>` headline), not from `title`.

Navigation order and labels are set in
[`content/_meta.js`](content/_meta.js): the key is the filename without its
extension; the value is the label, or an object (`title`, `display`, `type`,
`theme`), see the
[Nextra docs](https://nextra.site/docs/file-conventions/meta-file).

The available components (`<Hero>`, `<Typewriter>`, `<Certifications>`...) are
documented in **[docs/components.md](docs/components.md)**.

## Deploying

One-time setup:

1. Push the repository to GitHub (branch `main`).
2. **Settings -> Pages -> Build and deployment -> Source: GitHub Actions**.

Every push to `main` that changes the site (`app/`, `components/`, `content/`,
`public/`, the config files or the workflow) rebuilds and publishes it, one
deployment at a time. It stops if `npm audit` finds a high or critical
vulnerability. A manual run is available from the **Actions** tab.

- Repository `mon-portfolio` -> `https://USERNAME.github.io/mon-portfolio/`
- Repository named `USERNAME.github.io` -> `https://USERNAME.github.io/`

The workflow reads the sub-path from `actions/configure-pages`, so both cases,
and a custom domain, work without editing it.

## Documentation

| File                                     | Contents                                                 |
| ---------------------------------------- | -------------------------------------------------------- |
| [docs/components.md](docs/components.md) | The components you can use in MDX, with their props      |
| [docs/search.md](docs/search.md)         | How the Pagefind search works — read this when it breaks |

For anything beyond them, the [Nextra documentation](https://nextra.site/docs)
is authoritative.

## Still to do

1. **Internationalisation** — Nextra handles FR/EN through locale subfolders.

## Author

Maxime DEVOULX — [github.com/tw-nk-e](https://github.com/tw-nk-e)

## License

The **source code** of this repository is licensed under the
[PolyForm Noncommercial License 1.0.0](./LICENSE.md).

You are free to use, copy, modify and share it for **any noncommercial
purpose** — including personal projects, learning and experimentation.
**Commercial use is not permitted.**

The **personal content** — including but not limited to the written copy,
biography, project descriptions, images, logo and the name "Maxime DEVOULX" —
is © Maxime DEVOULX, all rights reserved, and is **not** covered by the above
license. Please replace it with your own if you reuse this project.

**Third-party code**, under the MIT License. Each notice is kept in the file
and covers only the adapted parts:

- the site backdrop (`components/space-backdrop.jsx` and its stylesheet),
  adapted from
  [Space Login](https://21st.dev/@naturaldoc/components/space-login) by
  naturaldoc; notice at the top of the file;
- the gloss sweep of the hero button (in `components/hero.module.css`),
  adapted from
  [Sparkle Shimmer Button](https://21st.dev/@abushaidislam7/components/sparkle-shimmer-button)
  by abushaidislam7; notice just above the rules it covers.

**Third-party logos** (`public/img/skills/`, and the certification badges in
`public/img/`) are trademarks of their owners and are covered by neither the
license nor the copyright above. The sources of the skill logos are listed in
[docs/components.md](docs/components.md#marquee).

> This project is source-available, not open source: unlike an OSI-approved
> open source license, the PolyForm Noncommercial License restricts commercial
> use.
