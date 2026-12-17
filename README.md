# Hari Om Hindu Temple

Design preview for [service details (#1)](https://github.com/S-E-I-N/worship-website/issues/1) and [the visitor homepage (#2)](https://github.com/S-E-I-N/worship-website/issues/2). Run `npm ci` and `npm run dev`, then open http://localhost:3000. Use Node 22 or 24 LTS.

- `npm test` runs Playwright in Google Chrome at seven widths from 320px through 1440px. It starts a development server on port 3148. Screenshots appear under test-results.
- `npm run build` creates the production build. Run `npm start` to serve it.

## Walk through the preview

1. Change the temple at the top of the page. The selection carries through the hours, next program, directions and available services. The two Sacramento locations are distinguished by street. The California schedule includes daily arti, weekly programs and a first-Friday event.
2. Choose **Book a service** and expand **Personal puja** to see the total with required supplies. Select **Preview booking** to try a time. The preview collects no personal information and sends no request. **Wedding ceremony** shows the provider approval flow.
3. Under **Plan a visit**, select Williams and choose **View services**. Compare a free visit with an unpriced consultation. Missing prices lead to a phone inquiry.
4. Phone, maps, contact and donation links are real destinations. The preview itself takes no bookings or payments.

## Replacing placeholders

Edit [app/preview.ts](app/preview.ts) for service terms, provider roles, sites, hours, program times and sample slots. The five examples use IDs from the [staff review inventory](https://github.com/S-E-I-N/worship-website/pull/19). A missing fee is `null`. A free appointment has zero base cost and zero required supplies. Donations do not affect the price. The cancellation text in [app/services.tsx](app/services.tsx) is also a placeholder.

Next.js prerenders the page. Client components share the temple selection for the current page visit. The next program updates in Pacific time, including for visitors outside California. A named event takes precedence when it starts at the same time as arti.

Typography and photos are served locally. Layout and reduced-motion rules live in app/style.css. The source photos are [Radha and Krishna](https://hariomhindutemple.org/wp-content/uploads/2022/11/20221104_134120-768x1024.jpg) and [Ganesha](https://hariomhindutemple.org/wp-content/uploads/2022/11/20221104_134128-768x1024.jpg).

## Before publication

Verify photo permissions, service assignments, fees, programs, hours and contact details with temple staff. The [current temple site](https://hariomhindutemple.org/) and [activities directory](https://hariomhindutemple.org/all-activities-2/) supplied initial reference information. About, contact, donations and all activities link there. Migrate or preserve those routes before switching the domain.

Keep the preview notices and `noindex` setting in [app/layout.tsx](app/layout.tsx) until the content is approved and a live scheduler replaces the preview. The CMS, booking backend and chat are separate work.
