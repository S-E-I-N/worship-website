# Hari Om Hindu Temple

Initial homepage for [issue #2](https://github.com/S-E-I-N/worship-website/issues/2). Run `npm ci` and `npm run dev`, then open http://localhost:3000. Use Node 22 or 24 LTS.

- `npm test` runs Playwright in Google Chrome at six widths and starts its own development server on port 3148. Screenshots appear under test-results.
- `npm run build` creates the production build. Run `npm start` to serve it.

## How the homepage works

Next.js renders the page at build time. The server component in app/page.tsx holds the schedule, service categories and location directory. The mobile menu in app/nav.tsx is the only custom client component. Service descriptions use native disclosure controls. Directions open Google Maps with the selected address. Service inquiries use a phone link.

Typography and photos are served locally. Layout and reduced-motion rules live in app/style.css. The source photos are [Radha and Krishna](https://hariomhindutemple.org/wp-content/uploads/2022/11/20221104_134120-768x1024.jpg) and [Ganesha](https://hariomhindutemple.org/wp-content/uploads/2022/11/20221104_134128-768x1024.jpg).

## Before publication

Verify photo permissions, program times, service availability and contact details with temple staff. The [current temple site](https://hariomhindutemple.org/) supplies the schedule and the [activities directory](https://hariomhindutemple.org/all-activities-2/) supplies locations. About, donations and the full activity list currently link to that site. Migrate or preserve these routes before switching the domain. The CMS, live pricing, booking and chat are separate work.
