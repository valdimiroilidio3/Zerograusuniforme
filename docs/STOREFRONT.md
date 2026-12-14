# ZERO GRAUS — storefront audit and operating notes

## Audit and design decisions

- Next.js App Router, React and Tailwind; the existing quotation data in
  `lib/quotation.ts` is the public catalogue. The 2026 price sheet is preserved
  at `public/media/cotacao-2026.webp`. Sizes and prices require shop confirmation.
- The older SQLite admin, order API and cart code still exist, but are not the
  source of the public catalogue. Vercel serverless storage is ephemeral; do not
  treat that SQLite database or uploaded files as persistent production storage.
- No authentic product or store photographs were supplied. Existing generated
  imagery is labelled illustrative; unmatched items show an explicit placeholder.
  No SKU, colour availability, stock, or product characteristics are invented.
- The old storefront redirected cart and product URLs. The new product pages
  resolve quotation-backed IDs; unknown/legacy product links still redirect to
  the catalogue. The new list is a client-side WhatsApp enquiry, not an order or
  payment system. It is stored in the visitor's browser, not shared across devices.
- Exact-single-value quotation cells can produce an **estimate** by the selected
  quotation band and quantity. Missing, annotated or multiple values are never
  parsed as one price; if any line lacks an unambiguous value the total is left
  for the shop to confirm. Size and colour are customer requests, not stock data.
- Contact and address are the owner's supplied values; maps opens the supplied
  place URL. No opening hours or unconfirmed policies/social accounts are shown.

## Configuration

`NEXT_PUBLIC_STORE_WHATSAPP_NUMBER` may override the primary number at **build
time** using 9–15 digits including country code. An absent or invalid value
falls back to the owner's supplied number. The secondary number is maintained in
`lib/quotation.ts`. The variable is public by design, not a secret. Rebuild after
changing it. No server environment or database is needed to view the catalogue.

Before launch: have the shop review all transcription, quotation bands and
prices, provide actual photographs and confirm availability. A real inventory,
admin editing and durable uploads would require a persistent backend and are not
implied by this storefront. Automated browser screenshot comparisons and field
performance data are not provided by the build.
