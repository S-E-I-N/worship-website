# Hari Om Hindu Temple

Design preview for [service details (#1)](https://github.com/S-E-I-N/worship-website/issues/1), [the visitor homepage (#2)](https://github.com/S-E-I-N/worship-website/issues/2) and [the temple calendar (#3)](https://github.com/S-E-I-N/worship-website/issues/3). Run `npm ci` and `npm run dev`, then open http://localhost:3000. Use Node 22 or 24 LTS.

- `npm test` runs Playwright in Google Chrome at seven widths from 320px through 1440px. It starts a development server on port 3148. Screenshots appear under test-results.
- `npm run build` creates the production build. Run `npm start` to serve it.

## Walk through the preview

1. Change the temple at the top of the page. The selection carries through the hours, next program, directions and available services. The two Sacramento locations are distinguished by street. The California schedule includes daily arti, weekly programs and a first-Friday event.
2. Choose **Book a service** and expand **Personal puja** to see the total with required supplies. Select **Preview booking** and choose an appointment date and a sample time. The arrows move one day at a time. Changing the date clears the time. Past times and dates closed to appointments are unavailable, using Pacific time. The preview collects no personal information and sends no request. **Wedding ceremony** shows the provider approval flow.
3. Under **Plan a visit**, select Williams and choose **View services**. Compare a free visit with an unpriced consultation. Missing prices lead to a phone inquiry.
4. Phone, maps, contact and donation links are real destinations. The preview itself takes no bookings or payments.

## Staff calendar

1. Run `npm run staff:key` once. Open [Staff](http://localhost:3000/staff) and paste the key from `.temple-preview/staff-key.txt`. The command preserves an existing key. Sign out when done. Reloading also clears the sign-in.
2. Pick a location. Edit its public phone, address and daily hours. Use **Programs** for daily, weekly or monthly gatherings. To cancel a single occurrence, choose a matching date and press **Skip date**. Add a special event for a one-time replacement.
3. Use **Special events** for dated gatherings. Select the flyer option to generate a flyer from the event details. The event disappears from the visitor schedule and moves into the staff archive at its end. **Closures** cancel public gatherings for a day. Check **Also block private appointments** to suppress the appointment examples for that date.
4. Choose **Save draft**, then **Preview draft**. Switch locations to review the shared draft. **Publish to demo** replaces all three local schedules together. Reload the visitor page to see changes. **Discard draft** restores the last published version before publication.

All times use America/Los_Angeles. An earlier end time rolls into the next day, including midnight. During the spring transition, a recurring time that does not exist is skipped. During the fall transition, a repeated time runs once at its first occurrence. An open visitor page checks for date changes and expired flyers every 15 seconds and when the tab becomes visible.

The [Netlify preview](https://hariommandir.netlify.app/) reads its placeholder schedule from [app/seed.ts](app/seed.ts). Visitor pages work without a writable disk. Keep the staff key local. Changes made in the local editor stay on that machine.

The first local save creates `.temple-preview/calendar.json`. Back up this file before a demo if you need to roll back published changes. Restore a backup while the server is stopped. Keep the key and calendar out of Git. The optional `TEMPLE_STAFF_KEY` and `TEMPLE_DATA_DIR` settings override the local defaults. Tests use a separate temporary directory and key.

This preview uses one server, a writable disk and a shared local staff key. A production rollout needs individual staff accounts, durable shared storage, approved details and a connection to the real appointment system. The editor has no access to the existing temple website.

## Replacing placeholders

Edit [app/preview.ts](app/preview.ts) for service terms, provider roles, site assignments and sample slots. The five examples use IDs from the [staff review inventory](https://github.com/S-E-I-N/worship-website/pull/19). A missing fee is `null`. A free appointment has zero base cost and zero required supplies. Donations do not affect the price. The cancellation text in [app/services.tsx](app/services.tsx) is also a placeholder.

Next.js reads the published calendar on each request. Client components share the temple selection for the current page visit. Each location has a schedule at `/locations/[slug]`. A named event takes precedence when it starts at the same time as arti.

Typography and photos are served locally. Layout and reduced-motion rules live in app/style.css. The source photos are [Radha and Krishna](https://hariomhindutemple.org/wp-content/uploads/2022/11/20221104_134120-768x1024.jpg) and [Ganesha](https://hariomhindutemple.org/wp-content/uploads/2022/11/20221104_134128-768x1024.jpg).

## Before publication

Verify photo permissions, service assignments, fees, programs, hours and contact details with temple staff. The [current temple site](https://hariomhindutemple.org/) and [activities directory](https://hariomhindutemple.org/all-activities-2/) supplied initial reference information. The giving quote and nonprofit wording come from the temple homepage. The About section quotes the [temple’s About page](https://hariomhindutemple.org/about-3/). Confirm the current tax status with staff before publishing. The extended About, contact, donations and all activities links still lead to the existing site. Migrate or preserve those routes before switching the domain.

Keep the preview notices and `noindex` setting in [app/layout.tsx](app/layout.tsx) until the content is approved and a live scheduler replaces the preview.
