# WhatsApp Link Preview Cache & Refresh Guide

WhatsApp caches Open Graph link previews aggressively per URL (`https://invitation-card-ap.vercel.app/`) and often ignores query-string cache busters (`?v=2`) when crawling social metadata.

## 1. Current Active Assets

- **Open Graph & Twitter Preview Image (`1200 × 630` JPEG):** `/og/reception-whatsapp-v2.jpg` (`https://invitation-card-ap.vercel.app/og/reception-whatsapp-v2.jpg`)
- **Metadata Source of Truth:** `config/site.config.ts` and `app/layout.tsx`

## 2. How to Refresh Artwork Without Cache Stale Hits

1. Save the new `1200 × 630` JPEG under `public/og/` with a new **versioned filename** (for example, `reception-whatsapp-v3.jpg`).
2. Update `OG_IMAGE_PATH` in `config/site.config.ts` to `/og/reception-whatsapp-v3.jpg`.
3. Deploy to production (`vercel --prod`) and verify `curl -I https://invitation-card-ap.vercel.app/og/reception-whatsapp-v3.jpg` returns `HTTP/2 200` with `Content-Type: image/jpeg`.
4. Scrape the updated URL once in Meta's Sharing Debugger (`https://developers.facebook.com/tools/debug/`) to inspect crawler tags (`og:title`, `og:description`, `og:image`).
5. Re-paste `https://invitation-card-ap.vercel.app/` into a fresh WhatsApp chat (existing WhatsApp chat threads may continue displaying previously cached cards).
