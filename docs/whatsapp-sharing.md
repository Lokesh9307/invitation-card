# WhatsApp / Open Graph sharing

## How it works

- The preview artwork lives at `public/og/reception-whatsapp.jpg` (1200 × 630, JPEG).
- `config/site.config.ts` owns the canonical URL, preview copy, artwork path and the WhatsApp share message.
- `app/layout.tsx` renders Open Graph and Twitter tags on the server using that config.
- `components/invitation/reception/ShareInvitation.tsx` is the guest-facing share/copy action used in the reception footer.

The artwork is generated from the real frame assets with:

```bash
python scripts/generate-og-image.py
```

Fonts used by the generator are in `scripts/og-fonts/` (same families as the site).

## Updating the artwork without stale previews

WhatsApp caches previews by URL, so a query string is not reliable. Publish a **new filename**:

1. Save the new artwork as `public/og/reception-whatsapp-v2.jpg` (increment the version each time).
2. Point `OG_IMAGE_PATH` in `config/site.config.ts` at the new file.
3. Deploy, then share the URL in a fresh WhatsApp chat to confirm.

Keep the previous version in place until chats have refreshed, then remove it.

## Verifying

Local production check:

```bash
pnpm build
npx next start -p 3100
curl -s http://localhost:3100/ | grep -E "og:|twitter:"
curl -sI http://localhost:3100/og/reception-whatsapp.jpg
```

Deployed check:

```bash
curl -sI -A "WhatsApp/2.24.1.79" https://invitation-card-ap.vercel.app/og/reception-whatsapp.jpg
curl -s -A "facebookexternalhit/1.1" https://invitation-card-ap.vercel.app/ | grep "og:"
```

Expect HTTP 200, `Content-Type: image/jpeg`, and the absolute `og:image` URL in the initial HTML.

If a chat still shows an old preview, send the link again in a **new** chat (WhatsApp scopes caches per chat) or wait for its cache to expire. Crawler caches (Facebook/WhatsApp) can also be refreshed by re-scraping with Meta's Sharing Debugger.

The scroll animation itself cannot run inside a WhatsApp chat bubble; the preview is always a static image and the cinematic experience starts after the recipient opens the link.
