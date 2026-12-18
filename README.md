# CV

Source for https://cv.daniel.tools - my curriculum vitae.

It is a static single page with no build step: `index.html`, `assets/css/site.css`, `assets/js/site.js` and `images/`. GitHub Pages serves it from the `main` branch, root path; `.nojekyll` turns Jekyll off. The custom domain is set by `CNAME` and served through Cloudflare.

Local preview: open `index.html` through any static server, for example `python3 -m http.server`.

There is no staging site: changes go straight to production. `npm run pdf` prints the page to `daniel-lopez-cv.pdf` from a local server, and `npm run og` rebuilds the share card `images/og-card.jpg` from the hero line. Run both before a push that changes the content.

Page views are counted with Cloudflare Web Analytics, which sets no cookies. Cloudflare adds its script at the edge; the security headers allow only that script. There are no other analytics or tracking scripts.
