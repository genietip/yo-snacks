# Shopify checkout setup

Yo-Snacks uses Shopify for the live product catalog, cart, inventory availability,
and hosted checkout. The website never collects payment details or uses Shopify
Admin credentials. It uses tokenless Storefront API access, which Shopify supports
for public product and cart operations.

## Shopify settings

1. In Shopify Admin, confirm the products and pack-size variants are active and
   available on the **Online Store** sales channel. The app reads the public
   catalog, not the theme layout.
2. Set prices and inventory for each variant.
3. Configure shipping zones/rates, payment methods, taxes, and store policies in
   Shopify Admin. Shopify calculates shipping and taxes during checkout.

The **Headless** sales channel is not required for this tokenless setup. Shopify
documents tokenless access for products, collections, and cart read/write
operations, with a query complexity limit of 1,000. The storefront queries a
limited number of products and variants to stay within that limit.

## AWS Amplify environment

Add these environment variables to the Amplify app for the branch that builds
Yo-Snacks, then redeploy:

| Variable | Value |
| --- | --- |
| `VITE_SHOPIFY_STORE_DOMAIN` | Your store's `your-store.myshopify.com` domain, without `https://` |

No token is required for the current setup. If you later add a public Storefront
API token, it may be supplied as `VITE_SHOPIFY_STOREFRONT_TOKEN`; it will be
included in the static site bundle. Never put an Admin API token, payment
credentials, or private app secrets in `VITE_` variables.

The domain can also be added to the local/Replit build environment to test the
shop preview. If it is missing, the shop page displays a setup message instead
of fake products or prices.

## Checkout flow

The shop page reads product variants from Shopify. Add-to-cart creates or updates
a Shopify cart, and the cart page redirects to Shopify's returned checkout URL.
Cart IDs are stored in the visitor's browser so the cart can be restored on a
later visit. Shopify documents tokenless Storefront API access in its
[API guide](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api).
