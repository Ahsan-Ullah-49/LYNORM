# Technical plan

| Part | Choice | Reason |
| --- | --- | --- |
| Framework | Next.js 16 App Router, React 19, TypeScript | Agreed stack. Pages are built ahead of time, only the form runs on the server |
| Styling | Tailwind CSS 4 with brand tokens, plus component styles in `src/styles` | Tokens in one place |
| Motion | GSAP with ScrollTrigger, SplitText and CustomEase, Lenis | Loaded after the page is readable |
| 3D | Three.js directly, without React Three Fiber | One scene with one owner. Saves about 50 KB and avoids React work in every frame |
| Form | `POST /api/contact` | Checks, limits, storage, email |
| Assistant | Answers stored in the project, searched in the browser | No monthly cost, no invented answers, works offline. Can be replaced by an AI model later |
| Content | Typed files in `src/content` | One place to change projects, services, answers and contact details |

## Folders

```
src/app         pages, sitemap, robots, api
src/components  one folder for each part of the site, shared parts in ui
src/content     all text and data
src/lib         form storage, email, limits, search
src/three       the 3D field and the assistant character
src/styles      tokens and component styles
scripts/art     image generation
scripts/check   checks in a real browser
```

## Lead flow

1. Browser sends the form. The hidden trap field and a minimum fill time stop simple bots.
2. Server checks every field, size and origin, and limits each address to 5 messages in 10 minutes.
3. The lead is stored first: Google Sheet if configured, and a file on the server.
4. Email is sent. If it fails, the lead is still stored and the visitor still sees success.
5. If nothing could store it, the visitor is told, keeps their text, and is offered WhatsApp and email.

Secrets live only in `.env.local` or the host's settings. See `.env.example`.

## Hosting

Needs a Hostinger plan that runs Node.js (Business or Cloud). `npm run build`, then `npm start`.
