# rishit.dev

Personal site for Rishit Agrawal: a single page built with Next.js and
shadcn/ui, exported as static HTML.

## Stack

- **Next.js 16** (App Router), set to `output: "export"` so it builds to plain files in `out/`
- **shadcn/ui** (Base UI style) for theming tokens and primitives (Button, Tooltip)
- **React Three Fiber** for the ring of dot-drawn objects in the hero (loaded client-side only; holds still under `prefers-reduced-motion`)
- **Motion** for the one-time fade-in on load
- **Tailwind CSS v4**, **Inter Tight**, **Lucide** icons, **next-themes** (dark by default, with a light mode)

## Running it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site → out/
```

## Editing content

Everything the site says lives in **`src/lib/site.ts`**: the Mercor
internship, experience, projects, research and links. The components only
handle layout.

The resume is served from `public/resume.pdf`. Replace that file to update it.

## Layout

```
src/app/              layout, page, 404, favicon (icon.svg)
src/components/
  hero.tsx            name, intro, links + the 3D object ring
  object-ring.tsx     the hero's rotating ring of dot-drawn objects (cricket, Trident, Berkeley, AI + security, dogsitting)
  dot-sphere.tsx      the earlier dot sphere; swap it back in hero.tsx
  cursor.tsx          animated arrow cursor (mouse/trackpad only)
  local-time.tsx      live Pacific time in the header
  sections.tsx        Experience, Projects, Research, Contact
  site-header.tsx     sticky nav
  ui/                 shadcn/ui components
src/lib/site.ts       all content
legacy/               the previous vanilla-JS "feature film" site, kept for reference
```

## Deploying

`netlify.toml` runs `npm run build` and publishes `out/`. Any static host works.
