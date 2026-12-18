# INSHOP — corporate site

The public site for INSHOP, served at https://in-shop.io.

One page, no build step: `index.html` with the film (`clip.mp4`) and the mark (`logo.png`).
Hebrew and English, switched in the page itself.

Hosted on GitHub Pages so the site costs nothing and depends on no hosting provider.
A copy also lives at https://sweetush.com/inshop/ (the original location).

## English address

https://in-shop.io/en/ opens in English; `?lang=en` (or `?lang=he`) on any page does the same.
`en/index.html` is generated from `index.html` by `node tools/build-en.mjs` (the "en page" GitHub Action
reruns it on every push), so edit only `index.html`.
