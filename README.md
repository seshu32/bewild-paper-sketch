# Bewild paper sketch

A design preview of the Bewild storefront: the home page, shop and collections, product details, combos, gifting, recipes, our story, blog, contact, FAQ, order tracking and the basket.

**It is for reviewing design, not for selling.** It shows fonts, type sizes, layout, mobile behaviour and the user experience. The data in it is not kept up to date:

- Products, prices and stock are a copy taken from Shopify (`assets/js/products.js`). They do not update when Shopify changes.
- **Checkout and "Buy now" go to the real bewild.life Shopify cart.** Anyone who goes through checkout places a real order.

Once the design is approved, decide with the BI team how live data will come in and who keeps it in sync, before this becomes the real site.

## What is in the repo

| Path | What it is |
|---|---|
| `*.html` | 15 pages, plain HTML. No build step and no framework. |
| `assets/css/` | `style.css` is shared by every page; the other files are page-specific. |
| `assets/js/` | `main.js` handles the shared parts: product cards, basket, navigation and carousels. `forms.js` sends every form. `products.js`, `recipes-data.js` and `blog-data.js` hold the copied content. |
| `assets/img/` | Site images. Product photos are in `assets/img/products/`. |
| `assets/data/` | Raw Shopify exports used to build `products.js`. No page loads them, and they are left out of the deployed image. |
| `DESIGN.md` | The design system: colours, type, components, rules. Read it before adding or restyling a page. |
| `Dockerfile`, `deploy/` | How the site is served on Coolify. |

Some images are not in the repo. They load from `cdn.shopify.com`, `bewild.life/cdn` and `ik.imagekit.io`: product galleries, recipe photos, blog and press images. They work only while those files stay where they are.

## Run it locally

```sh
python3 -m http.server 8081 --bind 127.0.0.1
```

Then open http://localhost:8081. Edits show on refresh. When you change a CSS or JS file, also bump its `?v=` tag in the HTML, or browsers may keep the old copy.

## Deploy on Coolify

| Setting | Value |
|---|---|
| Build pack | Dockerfile |
| Port | 80 |
| Health check path | `/healthz` |
| Environment variables | `SITE_PASSCODE` (required); `SITE_USER` (optional, defaults to `guest`) |

The site is served by nginx behind a passcode. The container will not start without `SITE_PASSCODE`: this keeps a preview with real checkout links away from the public. Every response also tells search engines not to index the site.

## Forms

This is a design preview, so **no form sends anything anywhere**: not to an email service and not to the live Shopify store. Each form still checks what was typed, then shows its normal success state with the line "Preview only: nothing was sent." This covers:

- the contact page message form
- the newsletter sign-up in the footer
- the 10% welcome offer, both in the home page popup and in the basket
- "Notify me when back in stock" on product pages

The 10% offer still adds its discount code to the checkout link, and checkout is the real Shopify store.

When the site goes live, sending has to be built properly. Decide with the BI team where submissions should go. The single place to change is `send()` in `assets/js/forms.js`.

## Fonts

ABC Arizona Flare loads from `https://supabase.ops.beforest.co/storage/v1/object/public/fonts_beforest_arizona/`, in three weights: Light 300, Regular 400 and Medium 500. Medium is set up, but no style uses it yet. The `@font-face` rules are at the top of `assets/css/style.css`. Each page also preloads Light and Regular in its `<head>`, so if the font address changes, update all 15 pages and `style.css`.
