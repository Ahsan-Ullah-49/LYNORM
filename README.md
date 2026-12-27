# LYNORM website

The website of LYNORM, a remote studio for web development, AI automation and video editing. One 3D scene made of blocks runs through the whole site: the blocks start out of line and set into place as you scroll.

## Status

| Part | State |
| --- | --- |
| Pages: home, services, 7 service pages, work, project pages, about, contact, legal, 404 | Built |
| Norm, the assistant with prepared answers | Built |
| Contact form with checks, limits and storage on the server | Built |
| Email and Google Sheet accounts for the form | To be connected |
| Projects | Three real ones and one concept. Twelve samples stay until real video and design work replaces them |
| Reviews | Eleven real reviews from Fiverr |
| Legal pages | Written, to be read by someone qualified |
| Hosting | On Vercel from `main`, waits for the domain |

`npm run check:launch` prints what is still missing.

## Built with

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Three.js, GSAP and Lenis. The reasons are in [docs/technical-plan.md](docs/technical-plan.md).

## Start

You need Node.js 22.15 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000. The site runs without any settings. To connect email, the Google Sheet or analytics, copy `.env.example` to `.env.local` and fill in what you have. Never commit `.env.local`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` and `npm run start` | The fast version visitors get |
| `npm test` | Tests for the assistant, the form and its limits |
| `npm run lint` | Looks for mistakes in the code |
| `npm run format` | Formats the code with Prettier |
| `npm run check:launch` | Lists what is missing before launch |
| `npm run check:mail` | Sends you a test message, the way the form does |

The files in `scripts/check` use the site in a real browser, like a visitor. Each one explains its options in its first lines.

## Where things are

```
src/app         pages, sitemap, robots and the contact API
src/components  one folder for each part: layout, home, services, work, about,
                contact, legal, assistant (Norm), demos and shared ui
src/content     all text and data: contact details, services, projects, answers
src/lib         form rules, saving messages, limits, search, SEO, scroll helpers
src/heroes      the moving opening of each page
src/three       the 3D scene, the version without a graphics card, and Norm
src/styles      colors, type and component styles
scripts/check   browser checks and the launch list
scripts/art     tools that draw the pictures
tests           automatic tests
docs            setup guide and technical plan
```

To change text, start in `src/content`. Pages and Norm read from the same files.

## How it works

- **3D scene:** one canvas serves every page ([src/three/world.ts](src/three/world.ts)). An element joins it with `data-world`. Phones get fewer blocks, a computer without a graphics card gets a plain 2D version, and visitors who ask for less motion get a still picture.
- **Motion:** pages mark their parts with data attributes and [src/components/layout/Motion.tsx](src/components/layout/Motion.tsx) moves them. Everything is readable without it.
- **Contact form:** the same rules run in the browser and on the server ([src/lib/lead.ts](src/lib/lead.ts)). A message is saved to a file first, then sent to email and the Google Sheet, so none is lost when one of them fails.
- **Norm:** finds prepared answers in the browser ([src/lib/search.ts](src/lib/search.ts)). Nothing a visitor types to him leaves the page.
- **Analytics:** loads only after the visitor accepts, and never receives what they type.

## More

- [docs/setup-guide.md](docs/setup-guide.md): details, projects, email, analytics and going live
- [DESIGN.md](DESIGN.md): concept, colors, type and motion

The name, logo, pictures and code belong to LYNORM. Libraries and fonts keep their own licenses.
