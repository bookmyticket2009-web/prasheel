
# Prasheel Shah — Portfolio

Personal portfolio of **Prasheel Shah**, Diploma in Computer Science Engineering (2nd year) at LJ Polytechnic. It presents the projects I've built, the courses and certificates I've completed, and my skills.

Built with React, TypeScript, Vite, React Three Fiber (three.js) and Lenis for smooth scrolling.

**Live site:** _add the Vercel URL here after deployment_

## Projects

| Project | Description | Repository |
| --- | --- | --- |
| EDITH | Mobile app that runs a local LLM on the phone, handling everyday tasks without cloud dependency. | [proofbox-ai](https://github.com/bookmyticket2009-web/proofbox-ai) |
| Little Hearthe | Responsive website for a local bakery, with a product showcase and customer contact options. | [bakery-web-app](https://github.com/bookmyticket2009-web/bakery-web-app) |
| Steam Squad Momos | Online ordering system for a real street-food stall, with Razorpay payments, pickup tokens and an admin dashboard. | [steam-squad](https://github.com/bookmyticket2009-web/steam-squad) |

## Certificates

- **Google Cybersecurity Professional Certificate** (Google, Coursera): [verify](https://coursera.org/verify/professional-cert/02NTNJ0I6TAS)
- **Google AI Professional Certificate** (Google, Coursera): [verify](https://coursera.org/verify/professional-cert/7PHZB95F6HNU)
- **Introduction to Cybersecurity** (Cisco Networking Academy), completed 05 Dec 2026. Cert ID `fa8337f1-6b38-4959-9c58-9da3275b1dc9`

## Run locally

```bash
npm install
npm run dev
```

Production build and preview:

```bash
npm run build
npm run preview
```

Requires Node.js 18 or newer.

## Deploy

The site deploys to Vercel with no extra setup. `vercel.json` sets the framework to Vite, the build command to `npm run build`, and the output directory to `dist`.

## Edit the content

All personal content lives in `src/data/`:

- `profile.ts`: name, role, email, GitHub link, bio and stats
- `projects.ts`: project titles, descriptions, technologies, features and links
- `learning.ts`: certificate and course status
- `skills.ts`: skill nodes, categories and descriptions
- `principles.ts`: the About section principles

## Project structure

```
src/
  App.tsx                 app shell, loading state and WebGL detection
  components/             navigation, hero, sections, cursor and intro build
  three/                  React Three Fiber scene, camera, starfield and centerpiece
  styles/                 design system and responsive rules
  data/                   editable content
  hooks/                  scroll, media query and section helpers
```

## Notes

- The 3D hero falls back to a static CSS layout when WebGL is unavailable.
- Reduced-motion preferences turn off smooth scrolling, camera movement, object animation and the custom cursor.
- Project visuals are made with CSS and SVG. The site uses no stock images.

