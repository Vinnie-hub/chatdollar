# ChatDollar.site

Static affiliate website for [MulaEarn](https://mulaearn.com). No build step: deploy the folder as-is (configured for Vercel via `vercel.json`).

## Structure
- `index.html`, `style.css`, `script.js` – homepage
- `about`, `how-it-works`, `faq`, `terms`, `privacy-policy` – info pages (inline CSS)
- `blog/` – articles; images in `blog/image/`
- `tools.html` + `tools.js` + `tools.css` – referral link generator (username only, noindex) + website-development WhatsApp button
- `js/affiliate.js` – applies `?ref=` to MulaEarn register links on every page (still understands the old `&c=` WhatsApp parameter so previously shared links keep working)
- `sw.js`, `manifest.json` – PWA (pages network-first; images/css/js cached for speed)
- `shared.css` – floating buttons (WhatsApp channel above Install App) + colour alignment, loaded on every page
- `js/fab.js` – install-button + service worker for pages without their own script
- `assets/` – optimized logo, favicons, app icons and `og-image.jpg` (1200x630 share image)

## Referral links
`https://chatdollar.site/?ref=username` – `ref` replaces the referral ID in every MulaEarn register button and is remembered per visitor. With no parameter, the referral IDs written in the HTML are used.

## Homepage live behaviour (`script.js`)
- **Online now** (header + stats card) changes a few seconds after every profile rotation (every 20s) by a small random amount and glides to the new number. Range follows the visitor's local time: about 1,000-2,000 by day, always above 2,000 from 6pm to midnight (max 2,500). Edit `ONLINE_BANDS` to tune it.
- **Profile status** alternates every time a profile appears: typing... then Looking to talk, then typing... and so on. A profile's very first appearance uses the `status` set in `allProfiles`; the state is remembered in `localStorage` (`cd_profile_status`).

## Contact & channel
- WhatsApp contact: `254729743223` (https://wa.me/254729743223)
- WhatsApp channel: https://whatsapp.com/channel/0029Vb8wTBiKbYMQ2nPhLO2R

## Images
All Cloudinary images were removed. Everything is served from `/assets` and `/blog/image` (blog images have 640px and 1200px WebP versions).
