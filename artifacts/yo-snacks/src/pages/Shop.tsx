import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Check, ShoppingBag, X } from "lucide-react";
import SharedNav from "@/components/SharedNav";
import { useShopifyCart } from "@/context/ShopifyCartContext";
import {
  formatShopifyMoney,
  getProducts,
  type ShopifyProduct,
} from "@/lib/shopify";

function getDefaultVariant(product: ShopifyProduct) {
  return (
    product.variants.nodes.find((variant) => variant.availableForSale) ??
    product.variants.nodes[0]
  );
}

export default function Shop() {
  const [products, setProducts] = useState<ShopifyProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [addingVariant, setAddingVariant] = useState<string | null>(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const { addItem, cart, checkout, configured, error, clearError } = useShopifyCart();

  useEffect(() => {
    let active = true;
    if (!configured) {
      setLoading(false);
      return;
    }

    getProducts()
      .then((items) => {
        if (active) {
          setProducts(items);
          setSelectedVariants(
            Object.fromEntries(
              items.flatMap((product) => {
                const variant = getDefaultVariant(product);
                return variant ? [[product.id, variant.id]] : [];
              }),
            ),
          );
        }
      })
      .catch((requestError) => {
        if (active) {
          setLoadError(
            requestError instanceof Error
              ? requestError.message
              : "We couldn't load the shop right now.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [configured]);

  const handleAdd = async (variantId: string) => {
    clearError();
    setAddingVariant(variantId);
    try {
      const updatedCart = await addItem(variantId);
      if (updatedCart) setCartDrawerOpen(true);
    } catch {
      // The cart context displays the Shopify error next to the shop controls.
    } finally {
      setAddingVariant(null);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#1A1A1A]">
      <SharedNav />
      <main className="mx-auto max-w-7xl px-5 py-6 md:px-10 md:py-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-600">
              Big flavor, shipped to you
            </p>
            <h1 className="font-display text-[clamp(2.5rem,6vw,4.5rem)] uppercase leading-none">
              Shop <span className="text-[#806300]">Yo-Snacks</span>
            </h1>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-gray-600 md:text-sm">
              Shop the lineup and check out securely through Shopify.
            </p>
          </div>
          <Link
            href="/cart"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-black/15 px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider transition-colors hover:border-[#806300] hover:text-[#806300]"
          >
            <ShoppingBag size={15} />
            Cart ({cart?.totalQuantity ?? 0})
          </Link>
        </div>

        {!configured ? (
          <ShopNotice title="Shopify checkout needs configuration">
            Add your Shopify <code>.myshopify.com</code> domain to the site’s
            build environment. This shop uses Shopify’s public tokenless
            Storefront API, so the Headless channel and an API token aren’t
            required. See <code>SHOPIFY_SETUP.md</code> for AWS Amplify steps.
          </ShopNotice>
        ) : loading ? (
          <p className="py-20 text-center text-sm text-gray-600">Loading the lineup…</p>
        ) : loadError ? (
          <ShopNotice title="We couldn't load the shop">{loadError}</ShopNotice>
        ) : products.length === 0 ? (
          <ShopNotice title="Products are not available yet">
            Publish products to this Yo-Snacks Headless storefront in Shopify,
            then refresh this page.
          </ShopNotice>
        ) : (
          <>
            {error && (
              <div
                role="alert"
                className="mb-6 rounded-xl border border-[#FF4D4D]/30 bg-[#FF4D4D]/10 px-4 py-3 text-sm text-[#ffb4b4]"
              >
                {error}
              </div>
            )}
            <div
              className="grid gap-4"
              style={{
                gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 18rem), 1fr))",
              }}
            >
              {products.map((product) => {
                const variant =
                  product.variants.nodes.find(
                    (item) => item.id === selectedVariants[product.id],
                  ) ?? getDefaultVariant(product);
                const availableVariants = product.variants.nodes;
                const unavailable = !variant?.availableForSale;

                return (
                  <article
                    key={product.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-gray-50"
                  >
                    <div className="flex aspect-[4/3] w-full shrink-0 items-center justify-center overflow-hidden bg-gray-100">
                      {product.featuredImage ? (
                        <img
                          src={product.featuredImage.url}
                          alt={product.featuredImage.altText || product.title}
                          loading="lazy"
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <div className="text-center font-display text-3xl uppercase text-[#1A1A1A]">
                          Yo-Snacks
                        </div>
                      )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col p-4">
                      <h2 className="font-display text-lg uppercase leading-tight">
                        {product.title}
                      </h2>
                      {product.description && (
                          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-gray-600 md:text-sm">
                          {product.description}
                        </p>
                      )}

                      {availableVariants.length > 1 && (
                        <label className="mt-4 block">
                          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-gray-600">
                            Pack size
                          </span>
                          <select
                            value={variant?.id ?? ""}
                            onChange={(event) =>
                              setSelectedVariants((current) => ({
                                ...current,
                                [product.id]: event.target.value,
                              }))
                            }
                            className="w-full rounded-xl border border-black/10 bg-white px-3 py-3 text-sm text-[#1A1A1A] outline-none focus:border-[#806300]"
                          >
                            {availableVariants.map((option) => (
                              <option key={option.id} value={option.id}>
                                {option.title} · {formatShopifyMoney(option.price)}
                                {!option.availableForSale ? " · Sold out" : ""}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}

                      <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                        <span className="text-lg font-bold text-[#806300]">
                          {variant ? formatShopifyMoney(variant.price) : "Unavailable"}
                        </span>
                        <button
                          type="button"
                          disabled={!variant || unavailable || addingVariant === variant.id}
                          onClick={() => variant && void handleAdd(variant.id)}
                          className="inline-flex items-center gap-2 rounded-full bg-[#FFE000] px-5 py-3 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-[#1A1A1A] hover:text-white disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
                        >
                          {addingVariant === variant?.id ? "Adding…" : unavailable ? "Sold Out" : "Add to Cart"}
                          {addingVariant !== variant?.id && <ArrowRight size={14} />}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </main>
      {cartDrawerOpen && cart && (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            aria-label="Close cart"
            className="absolute inset-0 bg-black/40"
            onClick={() => setCartDrawerOpen(false)}
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="added-to-cart-title"
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-black/10 bg-white text-[#1A1A1A] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-black/10 px-5 py-4">
              <div>
                <p className="flex items-center gap-2 text-sm font-bold">
                  <Check size={16} className="text-[#806300]" />
                  <span id="added-to-cart-title">Added to cart</span>
                </p>
                <p className="mt-1 text-xs text-gray-600">
                  {cart.totalQuantity} {cart.totalQuantity === 1 ? "item" : "items"} in your cart
                </p>
              </div>
              <button
                type="button"
                aria-label="Close cart"
                onClick={() => setCartDrawerOpen(false)}
                className="rounded-full p-2 text-gray-600 transition-colors hover:bg-gray-100 hover:text-black"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {cart.lines.nodes.map((line) => (
                <div key={line.id} className="flex gap-3">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                    {line.merchandise.product.featuredImage ? (
                      <img
                        src={line.merchandise.product.featuredImage.url}
                        alt={
                          line.merchandise.product.featuredImage.altText ??
                          line.merchandise.product.title
                        }
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <ShoppingBag size={20} className="text-[#806300]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-sm font-semibold leading-snug">
                      {line.merchandise.product.title}
                    </h2>
                    {line.merchandise.title !== "Default Title" && (
                      <p className="mt-1 text-xs text-gray-600">{line.merchandise.title}</p>
                    )}
                    <p className="mt-1 text-xs text-gray-600">Qty {line.quantity}</p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold">
                    {formatShopifyMoney(line.merchandise.price)}
                  </p>
                </div>
              ))}
            </div>
            <div className="space-y-3 border-t border-black/10 p-5">
              <Link
                href="/cart"
                onClick={() => setCartDrawerOpen(false)}
                className="flex w-full items-center justify-center rounded-full border border-[#806300] px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#806300] transition-colors hover:bg-[#FFE000]/15"
              >
                View Cart ({cart.totalQuantity})
              </Link>
              <button
                type="button"
                onClick={checkout}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FFE000] px-5 py-3 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-[#1A1A1A] hover:text-white"
              >
                Checkout <ArrowRight size={14} />
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function ShopNotice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-2xl rounded-3xl border border-black/10 bg-gray-50 p-7 text-center md:p-10">
      <ShoppingBag className="mx-auto mb-4 text-[#806300]" size={28} />
      <h2 className="font-display text-2xl uppercase">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-gray-600">{children}</p>
    </section>
  );
}
