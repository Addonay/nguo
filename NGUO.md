# Nguo

Run `bun install` and `bun run dev` from the root. The SvelteKit app serves the store and /dashboard. The @nguo/ui workspace contains the shadcn-svelte button and shared design tokens.

Use `bun run check` and `bun run build`. With the dev server on port 5173, use `bunx playwright install chromium` then `node test.mjs`. Set CHROME to use an installed Chromium executable.

The order flow is a prototype. Use sample data only. The dashboard is public and shares localStorage key nguo2 in the same browser. Phone and street address are discarded. Clear that key and reload to reset. The starter auth routes require a separate schema setup. Before launch, protect staff routes, move inventory and orders to transactional server storage, integrate payments and confirm delivery terms, product details and imagery.

## Visual references

Run `node ui-test.mjs` to exercise the landing page with all image requests blocked. The landing page uses generated photography from static/catalog. Its cutouts, labels, marks and controls are Svelte, CSS and SVG. Original Dribbble files remain in .inspo for comparison. The older store uses generated campaign images and eight sets of model and garment photographs. Dribbble references are saved in .inspo with their original source links. The revised Paper page is https://app.paper.design/file/01MA4SW6VA37S09H2TDQHAGG16/Pa2. Run `node review.mjs` for the four-width layout check. Set NGUO_DEVTOOLS=1 to enable the floating development tools.

## Original prototype photography from Unsplash
- 3.webp from https://images.unsplash.com/photo-1496747611176-843222e1e57c
- 17.webp from https://images.unsplash.com/photo-1539533018447-63fcce2678e3
- 15.webp from https://images.unsplash.com/photo-1536766820879-059fec98ec0a
- 5.webp from https://images.unsplash.com/photo-1515886657613-9f3515b0c78f
- 6.webp from https://images.unsplash.com/photo-1517841905240-472988babdf9
- 16.webp from https://images.unsplash.com/photo-1539109136881-3be0616acf4b
- 9.webp from https://images.unsplash.com/photo-1523398002811-999ca8dec234
- 7.webp from https://images.unsplash.com/photo-1521572163474-6864f9cf17ab
