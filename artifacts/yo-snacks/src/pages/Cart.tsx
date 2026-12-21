import { Link } from "wouter";
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import SharedNav from "@/components/SharedNav";
import { useShopifyCart } from "@/context/ShopifyCartContext";
import { formatShopifyMoney } from "@/lib/shopify";

export default function Cart() {
  const { cart, loading, busy, error, configured, changeQuantity, removeItem, checkout } =
    useShopifyCart();

  return (
    <div className="min-h-screen bg-[#1A1A1A] text-white">
      <SharedNav />
      <main className="mx-auto max-w-5xl px-5 py-12 md:px-10 md:py-16">
        <div className="mb-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#888888]">
            Your picks
          </p>
          <h1 className="font-display text-[clamp(3rem,8vw,5rem)] uppercase leading-none">
            Your <span className="text-[#FFE000]">Cart</span>
          </h1>
        </div>

        {error && (
          <div role="alert" className="mb-6 rounded-xl border border-[#FF4D4D]/30 bg-[#FF4D4D]/10 px-4 py-3 text-sm text-[#ffb4b4]">
            {error}
          </div>
        )}

        {!configured ? (
          <div className="rounded-3xl border border-white/10 bg-[#242424] p-8 text-center">
            <ShoppingBag className="mx-auto mb-4 text-[#FFE000]" size={28} />
            <h2 className="font-display text-2xl uppercase">Shopify checkout is not configured yet</h2>
            <p className="mt-3 text-sm text-gray-400">
              Add the Shopify Storefront settings described in <code>SHOPIFY_SETUP.md</code>.
            </p>
          </div>
        ) : loading ? (
          <p className="py-16 text-center text-sm text-gray-400">Loading your cart…</p>
        ) : !cart || cart.lines.nodes.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-[#242424] p-8 text-center md:p-12">
            <ShoppingBag className="mx-auto mb-4 text-[#FFE000]" size={30} />
            <h2 className="font-display text-2xl uppercase">Your cart is empty</h2>
            <p className="mt-2 text-sm text-gray-400">Pick your favorite flavor and we’ll get it ready.</p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#FFE000] px-6 py-3 text-xs font-bold uppercase tracking-wider text-black hover:bg-white"
            >
              <ArrowLeft size={14} /> Shop Snacks
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
            <section className="space-y-3" aria-label="Cart items">
              {cart.lines.nodes.map((line) => (
                <article
                  key={line.id}
                  className="flex gap-4 rounded-2xl border border-white/10 bg-[#242424] p-4 sm:items-center"
                >
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-white p-3">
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
                      <span className="font-display text-center text-xs uppercase text-black">Yo-Snacks</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-xl uppercase leading-tight">
                      {line.merchandise.product.title}
                    </h2>
                    {line.merchandise.title !== "Default Title" && (
                      <p className="mt-1 text-xs text-gray-400">{line.merchandise.title}</p>
                    )}
                    <p className="mt-2 text-sm font-bold text-[#FFE000]">
                      {formatShopifyMoney(line.merchandise.price)}
                    </p>
                    <div className="mt-3 flex items-center gap-3">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${line.merchandise.product.title}`}
                        disabled={busy}
                        onClick={() => void changeQuantity(line.id, line.quantity - 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 hover:border-[#FFE000] disabled:opacity-50"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="min-w-5 text-center text-sm">{line.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${line.merchandise.product.title}`}
                        disabled={busy}
                        onClick={() => void changeQuantity(line.id, line.quantity + 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 hover:border-[#FFE000] disabled:opacity-50"
                      >
                        <Plus size={13} />
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void removeItem(line.id)}
                        className="ml-auto inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-[#FF4D4D] disabled:opacity-50"
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </section>

            <aside className="h-fit rounded-2xl border border-white/10 bg-[#242424] p-5">
              <h2 className="font-display text-2xl uppercase">Order summary</h2>
              <div className="mt-5 flex justify-between text-sm text-gray-300">
                <span>Subtotal</span>
                <span>{formatShopifyMoney(cart.cost.subtotalAmount)}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-gray-500">
                Shipping and taxes are calculated by Shopify at checkout.
              </p>
              <div className="my-5 border-t border-white/10" />
              <button
                type="button"
                disabled={busy || cart.totalQuantity === 0}
                onClick={checkout}
                className="w-full rounded-full bg-[#FFE000] px-5 py-4 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? "Updating Cart…" : "Continue to Secure Checkout"}
              </button>
              <p className="mt-3 text-center text-[10px] font-bold uppercase tracking-widest text-gray-500">
                Secure checkout powered by Shopify
              </p>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
