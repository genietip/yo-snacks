const API_VERSION = "2026-10";

const rawStoreDomain = import.meta.env.VITE_SHOPIFY_STORE_DOMAIN?.trim();
const rawStorefrontToken = import.meta.env.VITE_SHOPIFY_STOREFRONT_TOKEN?.trim();

const storeDomain = rawStoreDomain?.replace(/^https?:\/\//, "").replace(/\/+$/, "");
const validStoreDomain = Boolean(
  storeDomain && /^[a-z0-9-]+\.myshopify\.com$/i.test(storeDomain),
);

export const isShopifyConfigured = validStoreDomain;

export type ShopifyMoney = {
  amount: string;
  currencyCode: string;
};

export type ShopifyImage = {
  url: string;
  altText: string | null;
};

export type ShopifyVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  price: ShopifyMoney;
  selectedOptions: Array<{ name: string; value: string }>;
};

export type ShopifyProduct = {
  id: string;
  title: string;
  handle: string;
  description: string;
  featuredImage: ShopifyImage | null;
  variants: { nodes: ShopifyVariant[] };
};

export type ShopifyCartLine = {
  id: string;
  quantity: number;
  merchandise: {
    id: string;
    title: string;
    availableForSale: boolean;
    price: ShopifyMoney;
    product: {
      title: string;
      featuredImage: ShopifyImage | null;
    };
  };
};

export type ShopifyCart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: {
    subtotalAmount: ShopifyMoney;
    totalAmount: ShopifyMoney;
  };
  lines: { nodes: ShopifyCartLine[] };
};

type GraphQLResponse<T> = {
  data?: T;
  errors?: Array<{ message: string }>;
};

const PRODUCTS_QUERY = `#graphql
  query YoSnacksProducts {
    products(first: 12, sortKey: BEST_SELLING) {
      nodes {
        id
        title
        handle
        description
        featuredImage { url altText }
        variants(first: 12) {
          nodes {
            id
            title
            availableForSale
            price { amount currencyCode }
            selectedOptions { name value }
          }
        }
      }
    }
  }
`;

const CART_FIELDS = `#graphql
  fragment YoSnacksCartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    cost {
      subtotalAmount { amount currencyCode }
      totalAmount { amount currencyCode }
    }
    lines(first: 50) {
      nodes {
        id
        quantity
        merchandise {
          ... on ProductVariant {
            id
            title
            availableForSale
            price { amount currencyCode }
            product {
              title
              featuredImage { url altText }
            }
          }
        }
      }
    }
  }
`;

async function shopifyRequest<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  if (!storeDomain || !validStoreDomain) {
    throw new Error("Add a valid Shopify myshopify.com domain to configure the shop.");
  }

  const response = await fetch(
    `https://${storeDomain}/api/${API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(rawStorefrontToken
          ? { "X-Shopify-Storefront-Access-Token": rawStorefrontToken }
          : {}),
      },
      body: JSON.stringify({ query, variables }),
    },
  );

  if (!response.ok) {
    throw new Error(`Shopify could not complete the request (${response.status}).`);
  }

  const result = (await response.json()) as GraphQLResponse<T>;
  if (result.errors?.length) {
    throw new Error(result.errors.map((error) => error.message).join(" "));
  }
  if (!result.data) {
    throw new Error("Shopify returned an empty response. Please try again.");
  }

  return result.data;
}

export async function getProducts(): Promise<ShopifyProduct[]> {
  const data = await shopifyRequest<{
    products: { nodes: ShopifyProduct[] };
  }>(PRODUCTS_QUERY);

  return data.products.nodes;
}

export async function getCart(cartId: string): Promise<ShopifyCart | null> {
  const data = await shopifyRequest<{ cart: ShopifyCart | null }>(
    `#graphql
      query YoSnacksCart($cartId: ID!) {
        cart(id: $cartId) { ...YoSnacksCartFields }
      }
      ${CART_FIELDS}
    `,
    { cartId },
  );

  return data.cart;
}

export async function createCart(
  merchandiseId: string,
  quantity: number,
): Promise<ShopifyCart> {
  const data = await shopifyRequest<{
    cartCreate: { cart: ShopifyCart | null; userErrors: Array<{ message: string }> };
  }>(
    `#graphql
      mutation YoSnacksCartCreate($input: CartInput!) {
        cartCreate(input: $input) {
          cart { ...YoSnacksCartFields }
          userErrors { message }
        }
      }
      ${CART_FIELDS}
    `,
    { input: { lines: [{ merchandiseId, quantity }] } },
  );

  return requireCart(data.cartCreate.cart, data.cartCreate.userErrors);
}

export async function addCartLine(
  cartId: string,
  merchandiseId: string,
  quantity: number,
): Promise<ShopifyCart> {
  const data = await shopifyRequest<{
    cartLinesAdd: { cart: ShopifyCart | null; userErrors: Array<{ message: string }> };
  }>(
    `#graphql
      mutation YoSnacksCartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
        cartLinesAdd(cartId: $cartId, lines: $lines) {
          cart { ...YoSnacksCartFields }
          userErrors { message }
        }
      }
      ${CART_FIELDS}
    `,
    { cartId, lines: [{ merchandiseId, quantity }] },
  );

  return requireCart(data.cartLinesAdd.cart, data.cartLinesAdd.userErrors);
}

export async function updateCartLine(
  cartId: string,
  lineId: string,
  quantity: number,
): Promise<ShopifyCart> {
  const data = await shopifyRequest<{
    cartLinesUpdate: { cart: ShopifyCart | null; userErrors: Array<{ message: string }> };
  }>(
    `#graphql
      mutation YoSnacksCartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
        cartLinesUpdate(cartId: $cartId, lines: $lines) {
          cart { ...YoSnacksCartFields }
          userErrors { message }
        }
      }
      ${CART_FIELDS}
    `,
    { cartId, lines: [{ id: lineId, quantity }] },
  );

  return requireCart(data.cartLinesUpdate.cart, data.cartLinesUpdate.userErrors);
}

export async function removeCartLine(
  cartId: string,
  lineId: string,
): Promise<ShopifyCart> {
  const data = await shopifyRequest<{
    cartLinesRemove: { cart: ShopifyCart | null; userErrors: Array<{ message: string }> };
  }>(
    `#graphql
      mutation YoSnacksCartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
        cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
          cart { ...YoSnacksCartFields }
          userErrors { message }
        }
      }
      ${CART_FIELDS}
    `,
    { cartId, lineIds: [lineId] },
  );

  return requireCart(data.cartLinesRemove.cart, data.cartLinesRemove.userErrors);
}

function requireCart(
  cart: ShopifyCart | null,
  userErrors: Array<{ message: string }>,
): ShopifyCart {
  if (userErrors.length) {
    throw new Error(userErrors.map((error) => error.message).join(" "));
  }
  if (!cart) {
    throw new Error("Shopify did not return your cart. Please try again.");
  }
  return cart;
}

export function formatShopifyMoney(money: ShopifyMoney): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: money.currencyCode,
  }).format(Number(money.amount));
}
