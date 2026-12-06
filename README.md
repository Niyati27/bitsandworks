# Bits & Works — static site

Plain HTML/CSS/JS. No build step, no backend. Upload the whole folder to any static host.

## Files
- `index.html` — the page. All copy, prices and portfolio cards live here (look for `TODO` comments).
- `style.css` — styles. Colours and fonts are CSS variables at the top.
- `script.js` — animations, menu-board demo, FAQ, contact form. Degrades gracefully if the CDN fails.
- `images/` — project photography, a real anonymized invoice-dashboard screenshot, and optimized founder photos.

## Hosting on S3 + CloudFront (recommended)
1. Create a bucket, upload the folder contents (not the folder itself) so `index.html` is at the root.
2. Easiest: enable **Static website hosting** on the bucket, index document `index.html`, error document `index.html`.
3. Put **CloudFront** in front of it for HTTPS and your domain (free ACM certificate). Set the default root object to `index.html`.
4. Cache: `index.html` → `Cache-Control: no-cache`; `style.css`, `script.js`, `images/*` → `max-age=86400`.
5. Point your domain's DNS (Route 53 or your registrar) at the CloudFront distribution.

Netlify or Cloudflare Pages also work: drag the folder in, done.

## Before launch
- The canonical URL, Open Graph URL, and JSON-LD use `https://bitsandworks.com/`. The domain appeared available at Porkbun for $11.81 USD/year with the same renewal price when checked; purchase it and configure DNS/HTTPS before launch.
- The About section uses optimized JPEGs made from the supplied HEIC photos (`images/raj-profile.jpg` and `images/raj-casual.jpg`); the original HEICs are retained.
- Contact form: submissions are sent to `https://formspree.io/f/mnqoavke` using `fetch` from `script.js`. Confirm the Formspree form is active and verify the site domain in Formspree before launch.
- Add social links in the footer once the accounts exist (see the comment in `index.html`).
- Portfolio: case studies are intentionally anonymized and use project photography, a real dashboard screenshot, and a redacted screenshot of the NAS secure sign-in flow. The NAS image shows access approval, not the file browser.
- The hero includes a lightweight CSS interface illustration on wide screens; it animates in once and is hidden on smaller screens. Reduced-motion preferences are respected by the global motion rules.
