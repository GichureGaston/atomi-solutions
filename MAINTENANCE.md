# Website maintenance (Atomi marketing site)

This site is a static site in `docs/` (GitHub Pages style, no build step).  
Open `docs/index.html` locally in a browser, or serve the folder with any static server for a closer preview.

## Staging / preview
- Create a branch, edit files in `docs/`, and open a pull request.
- Preview locally: `python3 -m http.server 8080 --directory docs` then open `http://localhost:8080/`.
- Merge to the publishing branch only after checking the mobile layout and forms.

## Weekly
- Check broken links, 404s, and console errors on every page.
- Test the demo form, WhatsApp button (after real number is set), email links, and receipt modal.
- Confirm pricing, pilot wording, and contact details are still correct.

## Monthly
- Review analytics (only after consent) for demo requests, WhatsApp clicks, pricing views, and waitlist signups; segment by country/trade where possible.
- Run Lighthouse mobile checks (Performance, Accessibility, Best Practices, SEO).
- Re-check page speed on a mid-range Android / slow 3G–4G.
- Verify product claims against the actual product (features, pricing, supported platforms).

## Quarterly
- Review conversion goals and copy.
- Refresh screenshots when the app UI changes.
- Review security/legal pages and cookie/analytics configuration.
- Add real case studies only when you have permission and verifiable facts.

## Every 18–36 months
- Consider a visual refresh/redesign while keeping the design system tokens.

## When the product roadmap changes (important)
Re-check website claims whenever features/markets ship or change. In particular:
- M-Pesa offline caveat ("cash/card work offline; M-Pesa confirms when back online").
- eTIMS is Kenya-specific only.
- Card is manual capture (no live terminal integration) unless confirmed otherwise.
- No Pochi la Biashara, no electronics serial/warranty, no emailed/SMS receipts unless shipped.
- iOS/desktop availability only when confirmed.
- Region/payment/tax support only when actually live.

## Backups (off-site)
- Keep the Git repository mirrored to a second remote (off-site).
- Export/download analytics and form leads regularly.
- Test a restore quarterly: clone the mirror, serve `docs/`, and confirm the site works.
