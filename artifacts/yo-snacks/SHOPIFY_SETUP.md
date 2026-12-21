# Shopify checkout setup

Yo-Snacks uses Shopify for the live product catalog, cart, inventory availability,
and hosted checkout. The website never collects payment details and does not use
Shopify Admin credentials.

## Shopify settings

1. In Shopify Admin, confirm the products and pack-size variants are active and
   published to the Yo-Snacks **Headless storefront**. Publishing only to the
   Online Store theme does not publish products to a separate Headless storefront.
2. Set prices and inventory for each variant.
3. Configure shipping zones/rates, payment methods, taxes, and store policies in
   Shopify Admin. Shopify calculates shipping and taxes during checkout.
4. Create a **public Storefront API access token** using Shopify's **Headless**
   sales channel. Keep its default Storefront API permissions, which allow the
   storefront to read products and create carts/checkouts. Do not use an Admin
   API token.

## AWS Amplify environment

Add these environment variables to the Amplify app for the branch that builds
Yo-Snacks, then redeploy:

| Variable | Value |
| --- | --- |
| `VITE_SHOPIFY_STORE_DOMAIN` | Your store's `your-store.myshopify.com` domain, without `https://` |
| `VITE_SHOPIFY_STOREFRONT_TOKEN` | The public Storefront API access token |

The Storefront token is meant for buyer-facing storefront requests and will be
included in the static site bundle. It must never be an Admin API token or grant
Admin permissions. Do not put payment credentials, Admin tokens, or private app
secrets in `VITE_` variables.

The same variables can be added to the local/Replit build environment to test
the shop preview. If they are missing, the shop page displays a setup message
instead of fake products or prices.

## Checkout flow

The shop page reads product variants from Shopify. Add-to-cart creates or updates
a Shopify cart, and the cart page redirects to Shopify's returned checkout URL.
Cart IDs are stored in the visitor's browser so the cart can be restored on a
later visit.
