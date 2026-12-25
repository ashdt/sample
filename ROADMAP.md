# Roadmap

<!-- Written by Craft from the project's Roadmap tab; edit it there, not here. -->

## To Do

_Nothing yet._

## Doing

_Nothing yet._

## Done

- Product detail pages and product pictures
  Product pages and pictures are in. Each of the six products now has a drawn picture, a short description, and its own page (`public/product.html?id=…`) with Add to cart. The Products list shows a thumbnail, and the picture and name link to the detail page. `npm test` passes (4/4); I didn't check the pages in a browser. **Security:** fixed 1: Added the X-Content-Type-Options: nosniff header to every response, now that the server serves SVG pictures. · 2 minor: Contact form messages are not rate-limited; The app has no security headers beyond nosniff
