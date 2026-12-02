# ChatDollar.site

Static affiliate website for [MulaEarn](https://mulaearn.com). No build step: deploy the folder as-is (configured for Vercel via `vercel.json`).

## Structure
- `index.html`, `style.css`, `script.js` – homepage
- `about`, `how-it-works`, `faq`, `terms`, `privacy-policy` – info pages (inline CSS)
- `blog/` – articles; images in `blog/image/`
- `tools.html` + `tools.js` + `tools.css` – referral link generator (noindex)
- `js/affiliate.js` – applies `?ref=` and `&c=` (WhatsApp) to MulaEarn register links and support links on every page
- `sw.js`, `manifest.json` – PWA (pages network-first; images/css/js cached for speed)
- `shared.css` – floating buttons (WhatsApp channel above Install App) + colour alignment, loaded on every page
- `js/fab.js` – install-button + service worker for pages without their own script
- `assets/` – optimized logo, favicons, app icons and `og-image.jpg` (1200x630 share image)

## Referral links
`https://chatdollar.site/?ref=username&c=<coded number>` – `ref` replaces the referral ID in every MulaEarn register button; `c` swaps the WhatsApp support number. Both are remembered per visitor. With no parameter, the referral IDs written in the HTML are used.


## Contact & channel
- WhatsApp contact: `254729743223` (https://wa.me/254729743223)
- WhatsApp channel: https://whatsapp.com/channel/0029Vb8wTBiKbYMQ2nPhLO2R

## Images
All Cloudinary images were removed. Everything is served from `/assets` and `/blog/image` (blog images have 640px and 1200px WebP versions).
