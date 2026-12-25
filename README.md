# Sample

A small shop with Home, Products, a detail page for each product (`public/product.html?id=mug`), Cart and Contact. No packages to install.

```
npm start   # http://127.0.0.1:3000
npm test
```

- `server.js` serves the pages in `public/` and a small API.
- `src/shop.js` holds the rules and product data: search, cart total and message checks.
- `public/*.svg` are the product pictures, named after each product id.
- Nothing is stored on the server. The cart stays in your browser.
