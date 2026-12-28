# Components available in MDX

Reference for the components you can use inside `content/`. To run and deploy
the project, see the [README](../README.md).

## In-house components

They live in `components/` and are imported by a path **relative to
`content/`**, so always through `../components/`.

### `<Hero>`

Home page banner: animated badge, headline, tagline and call to action, each
revealed just after the previous one.

```mdx
import { Hero } from '../components/hero';

<Hero
  badge="Cloud Architect AWS · DevOps"
  headline="Concevoir des plateformes AWS qui tiennent dans le temps"
  subline={
    <>
      Je suis Maxime, <strong>Technical Leader Cloud (AWS)</strong>.
    </>
  }
  cta={{ label: 'About me', href: '/about' }}
/>
```

| Prop       | Type              | Purpose                                                 |
| ---------- | ----------------- | ------------------------------------------------------- |
| `headline` | text or JSX       | Renders the page's `<h1>`                               |
| `subline`  | text or JSX       | Tagline under the headline                              |
| `badge`    | text or JSX       | Pill with an animated border. Decorative, not clickable |
| `cta`      | `{ label, href }` | Button: a chevron draws itself, a gloss sweeps on hover |

> [!WARNING]
> `Hero` **produces the page's `<h1>`**. Do not write a Markdown `# Title`
> beside it, or the page ends up with two `<h1>` elements — bad for search
> engines and for screen readers.

That headline also feeds the search index: it is what shows up as the result
title, not the `title` from the front matter.

Tuning: the badge border speed lives in `--badge-speed`, at the top of
[`components/hero.module.css`](../components/hero.module.css).

### `<Typewriter>`

Types a list of phrases one character at a time, erases them, moves on.

```mdx
import { Typewriter } from '../components/typewriter';

<Typewriter
  text={['CloudOps', 'NetOps', 'DevOps & GitOps', 'SecOps', 'FinOps']}
  speed={100}
  loop={true}
/>
```

| Prop          | Default | Purpose                                           |
| ------------- | ------- | ------------------------------------------------- |
| `text`        | —       | A string, or a list of strings to cycle through   |
| `speed`       | `100`   | Milliseconds per character while typing           |
| `deleteSpeed` | `50`    | Milliseconds per character while erasing          |
| `delay`       | `1500`  | How long a finished phrase is held before erasing |
| `loop`        | `false` | Start over after the last phrase                  |
| `cursor`      | `"\|"`  | Cursor character                                  |
| `className`   | —       | To override the typography                        |

Without `loop`, the list plays through **once** in full and then stops. Every
phrase is present in the HTML for screen readers and for the search index,
including those not yet typed out.

The typing pauses when the visitor is away, like every animation of the site:
see [Animations pause when nobody is there](#animations-pause-when-nobody-is-there).

### `<Marquee>`

An endless scrolling line of labels, each with an optional logo.

Text only:

```mdx
import { Marquee } from '../components/marquee';

<Marquee items={['Terraform', 'Python', 'Linux', 'BGP']} />
```

With logos, as paths from `public/`:

```mdx
<Marquee
  items={[
    { label: 'Terraform', image: '/img/skills/terraform.svg' },
    { label: 'Python', image: '/img/skills/python.svg' },
    { label: 'Linux', image: '/img/skills/linux.svg' },
  ]}
/>
```

Slower, to the right, and held under the pointer:

```mdx
<Marquee items={['Terraform', 'Python']} speed={25} reverse pauseOnHover />
```

| Prop           | Default | Purpose                                                   |
| -------------- | ------- | --------------------------------------------------------- |
| `items`        | —       | Strings, or `{ label, image }`. Each label must be unique |
| `speed`        | `42`    | Pixels per second                                         |
| `gap`          | `32`    | Pixels between two labels                                 |
| `reverse`      | `false` | Scroll to the right                                       |
| `pauseOnHover` | `false` | Hold while the pointer is over the line                   |
| `fade`         | `true`  | Fade both edges out. `fade={false}` for sharp edges       |

The order is shuffled on every visit. Screen readers and the search index get
the list once, in the order it was written, and so do visitors who ask their
system for reduced motion: they see every label, still, over several lines.

The scrolling pauses off screen and when the visitor is away: see
[Animations pause when nobody is there](#animations-pause-when-nobody-is-there).

Tuning: the size is the `font-size` of `.item`, in
[`components/marquee.module.css`](../components/marquee.module.css). The logos
follow it.

Logos live in `public/img/skills/`. The AWS ones come from the official
[AWS Architecture Icons](https://aws.amazon.com/architecture/icons/), the others
from [Iconify](https://iconify.design) and
[Dashboard Icons](https://github.com/homarr-labs/dashboard-icons). They remain
trademarks of their owners.

### `<RevealFx>`

The reveal animation the `Hero` is built on: a left-to-right wipe, a light blur
and a fade. Usable on its own to bring in any block.

```mdx
import { RevealFx } from '../components/reveal-fx';

<RevealFx as="h2" delay={0.3} translateY={0.5}>
  A section that eases into view
</RevealFx>
```

| Prop         | Default | Purpose                                                         |
| ------------ | ------- | --------------------------------------------------------------- |
| `as`         | `'div'` | Element to render                                               |
| `delay`      | `0`     | Seconds before the animation starts                             |
| `speed`      | `1.5`   | Duration in seconds                                             |
| `translateY` | `0`     | Starting vertical offset — a number in `rem`, or any CSS length |

### `<Certifications>`

Grid of certification cards, with a status pill derived from the expiry date.

```mdx
import { Certifications } from '../components/cert-card';

<Certifications
  items={[
    {
      title: 'AWS Certified Solutions Architect – Professional',
      href: 'https://aws.amazon.com/certification/certified-solutions-architect-professional',
      image: '/img/aws-sap.png',
      expires: '2029-10-10',
    },
  ]}
/>
```

| Item key     | Purpose                                             |
| ------------ | --------------------------------------------------- |
| `title`      | Name of the certification                           |
| `href`       | External link, opened in a new tab                  |
| `image`      | Path from `public/`, e.g. `/img/aws-sap.png`        |
| `expires`    | ISO date `YYYY-MM-DD`, optional                     |
| `comingSoon` | `true` for a certification in preparation, optional |

The status pill:

- `comingSoon: true` -> faded badge and a violet "Coming soon" pill. It takes
  precedence over `expires`.
- `expires` in the future -> "Active · until ...".
- `expires` in the past -> greyed-out badge and "Expired · since ...".
- neither -> no pill (a certification that never expires).

The status is worked out when the site is built: an expiry turns to "Expired"
with the first deployment after that date.

Images go in `public/img/`. Write the path **from the site root**
(`/img/...`): the component adds the GitHub Pages prefix itself.

### `<ImageRight>`

An image on the right of the text that follows it, which wraps around it. On a
phone-width screen it sits centred above the text instead.

```mdx
import { ImageRight } from '../components/image-right';
import photo from '../public/img/photo.jpg';

<ImageRight src={photo} alt="Portrait de Maxime DEVOULX" />

The paragraphs that follow wrap around the image.
```

Everything that follows wraps, headings included. To choose what sits beside
the image and start the rest below it, put that content **inside**:

```mdx
<ImageRight src={photo} alt="Portrait de Maxime DEVOULX">
  Beside the image, aligned with its top.
</ImageRight>

## Below the image, however short the text above
```

| Prop       | Default | Purpose                                              |
| ---------- | ------- | ---------------------------------------------------- |
| `src`      | —       | The image, as a static `import` (not a path string)  |
| `alt`      | —       | Text alternative; `""` for a purely decorative image |
| `width`    | `240`   | Displayed width in px, capped at 40% of the column   |
| `priority` | `false` | `true` when seen without scrolling: loaded at once   |
| `children` | —       | Optional. What sits beside the image, and only that  |

Unlike `<Certifications>`, `src` is **imported**, not written as a path: Next
reads the file's real size at build time (no layout shift while it loads) and
adds the GitHub Pages prefix by itself. Without children, place the component
**just before** the text it should sit beside.

Add `priority` to an image seen without scrolling, such as a portrait at the
top of a page: it is then fetched first and right away. Without it, the image
loads lazily, only once the browser has laid the page out, which delays the
moment the page looks complete.

### `<Experience>`, `<Position>`, `<Milestone>`

Professional experience as a vertical timeline: one card per position, and in
each card what was done, year by year. Static HTML; the only script is the
bounce of a `collapsible` milestone.

```mdx
import { Experience, Position, Milestone } from '../components/experience';

<Experience>
  <Position title="Technical Leader Cloud" company="Entreprise" start="2025-01">
    <Milestone year="2025">
      What was done that year. Plain MDX: **bold**, [links](/about), lists.
    </Milestone>
  </Position>
</Experience>
```

| Component   | Prop          | Purpose                                                                                                   |
| ----------- | ------------- | --------------------------------------------------------------------------------------------------------- |
| `Position`  | `title`       | Job title, rendered as the card's `<h2>`                                                                  |
| `Position`  | `company`     | Optional, shown under the title                                                                           |
| `Position`  | `start`       | `YYYY-MM` (or `YYYY`), displayed as `janv. 2025`                                                          |
| `Position`  | `end`         | Same format. **Leave it out for the current position**: it then reads "aujourd'hui" and gets a filled dot |
| `Milestone` | `year`        | Year label beside the text                                                                                |
| `Milestone` | `collapsible` | Optional. Shows only the year, in a row with a chevron on the right that unfolds its text on a click      |

List positions from the most recent down, and milestones the same way. The
cards' titles are not in the page's table of contents: Nextra only lists the
page's Markdown headings.

`collapsible` is for a year long enough to bury the ones after it:

```mdx
<Milestone year="2025" collapsible>
  ...
</Milestone>
```

Consecutive `collapsible` years are joined in one block, and the one that opens
detaches from its neighbours with a bounce, like beUI's
[Bouncy Accordion](https://beui.dev/components/motion/bouncy-accordion). Several
years can be open at once.

Each row is a native `<details>`: the whole text stays in the page for search
engines and Pagefind, and the rows still open without JavaScript. Visitors who
ask their system for reduced motion get no animation. The springs and the limit
on the bounce (`MAX_OVERSHOOT`) are at the top of
[`components/bouncy-accordion.jsx`](../components/bouncy-accordion.jsx).

### `<ReadMore>`

Shows the top of its content, faded out, with a "Voir plus" button that unfolds
the rest. How much shows while collapsed is set by `--read-more-peek`, at the
top of [`components/read-more.module.css`](../components/read-more.module.css).

```mdx
import { ReadMore } from '../components/read-more';

<ReadMore>A long text.</ReadMore>
```

## Animations pause when nobody is there

After five minutes without any input on a tab left in front — no mouse move,
tap, key, wheel or scroll — every animation of the site holds where it stands:
the star field behind every page, the `<Typewriter>`, and all CSS animations
(the `<Hero>` badge, the `<Marquee>`, the typewriter's cursor). The next input,
or coming back to the tab, resumes them from there. A tab in the background
needs none of this: the browser already stops drawing it.

- The signal lives in [`components/idle.js`](../components/idle.js). The delay
  is `IDLE_MS`, at the top of the file.
- A CSS animation needs nothing: the `html[data-idle]` rule in
  [`app/globals.css`](../app/globals.css) pauses them all.
- A scripted animation subscribes with `onIdleChange(callback)` and stops
  scheduling while `isIdle()` is true. `<Typewriter>` is a short example.

## Nextra components

Shipped with the theme, importable from `nextra/components` with nothing to
install:

```mdx
import { Cards, Callout, Steps, Tabs } from 'nextra/components';
```

The ones that earn their place here:

| Component              | Use                                                                              |
| ---------------------- | -------------------------------------------------------------------------------- |
| `Cards` / `Cards.Card` | Grid of links to other pages                                                     |
| `Callout`              | Coloured box (`type="default" \| "info" \| "warning" \| "error" \| "important"`) |
| `Steps`                | Numbers the headings it contains, automatically                                  |
| `Tabs`                 | Tabbed content                                                                   |
| `FileTree`             | File tree diagram                                                                |
| `Bleed`                | Breaks out of the content column, for a wide image                               |
| `Button`               | The theme's button                                                               |

Also exported: `Banner`, `Collapse`, `ImageZoom`, `Mermaid`, `Playground`,
`Popup`, `Select`, `Head`, `Search`, `MathJax`. See the
[Nextra documentation](https://nextra.site/docs/built-ins).

Plain Markdown, GFM (tables, task lists) and syntax-highlighted code blocks
work everywhere, with no import.

> [!NOTE]
>
> GitHub alerts also work in MDX pages, rendered as a `<Callout>`, on one
> condition: an empty `>` line right after the marker. Without it, the page
> shows `[!NOTE]` as plain text. Allowed types: `NOTE`, `TIP`, `IMPORTANT`,
> `WARNING`, `CAUTION`; any other one fails the build.
