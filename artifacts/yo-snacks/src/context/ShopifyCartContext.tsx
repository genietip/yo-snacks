import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  addCartLine,
  createCart,
  getCart,
  isShopifyConfigured,
  removeCartLine,
  updateCartLine,
  type ShopifyCart,
} from "@/lib/shopify";

const CART_STORAGE_KEY = "yo-snacks-shopify-cart-id";

type ShopifyCartContextValue = {
  cart: ShopifyCart | null;
  loading: boolean;
  busy: boolean;
  error: string | null;
  configured: boolean;
  addItem: (variantId: string, quantity?: number) => Promise<ShopifyCart | null>;
  changeQuantity: (lineId: string, quantity: number) => Promise<void>;
  removeItem: (lineId: string) => Promise<void>;
  checkout: () => void;
  clearError: () => void;
};

const ShopifyCartContext = createContext<ShopifyCartContextValue | null>(null);

export function ShopifyCartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<ShopifyCart | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveCart = useCallback((nextCart: ShopifyCart | null) => {
    setCart(nextCart);
    if (nextCart) {
      window.localStorage.setItem(CART_STORAGE_KEY, nextCart.id);
    } else {
      window.localStorage.removeItem(CART_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const restoreCart = async () => {
      if (!isShopifyConfigured) {
        if (active) setLoading(false);
        return;
      }

      const savedCartId = window.localStorage.getItem(CART_STORAGE_KEY);
      if (!savedCartId) {
        if (active) setLoading(false);
        return;
      }

      try {
        const restoredCart = await getCart(savedCartId);
        if (active) saveCart(restoredCart);
      } catch (restoreError) {
        if (active) {
          window.localStorage.removeItem(CART_STORAGE_KEY);
          setError(
            restoreError instanceof Error
              ? restoreError.message
              : "We couldn't restore your cart.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void restoreCart();
    return () => {
      active = false;
    };
  }, [saveCart]);

  const runCartUpdate = useCallback(
    async (update: () => Promise<ShopifyCart>): Promise<ShopifyCart | null> => {
      setBusy(true);
      setError(null);
      try {
        const updatedCart = await update();
        saveCart(updatedCart);
        return updatedCart;
      } catch (updateError) {
        setError(
          updateError instanceof Error
            ? updateError.message
            : "We couldn't update your cart. Please try again.",
        );
        return null;
      } finally {
        setBusy(false);
      }
    },
    [saveCart],
  );

  const addItem = useCallback(
    async (variantId: string, quantity = 1) => {
      if (!isShopifyConfigured) {
        const message = "Online ordering is being set up. Please check back soon.";
        setError(message);
        throw new Error(message);
      }

      if (cart) {
        return runCartUpdate(() => addCartLine(cart.id, variantId, quantity));
      }
      return runCartUpdate(() => createCart(variantId, quantity));
    },
    [cart, runCartUpdate],
  );

  const changeQuantity = useCallback(
    async (lineId: string, quantity: number) => {
      if (!cart) return;
      if (quantity <= 0) {
        await runCartUpdate(() => removeCartLine(cart.id, lineId));
      } else {
        await runCartUpdate(() => updateCartLine(cart.id, lineId, quantity));
      }
    },
    [cart, runCartUpdate],
  );

  const removeItem = useCallback(
    async (lineId: string) => {
      if (!cart) return;
      await runCartUpdate(() => removeCartLine(cart.id, lineId));
    },
    [cart, runCartUpdate],
  );

  const checkout = useCallback(() => {
    if (!cart?.checkoutUrl) {
      setError("Your Shopify checkout link isn't ready yet. Please try again.");
      return;
    }
    window.location.assign(cart.checkoutUrl);
  }, [cart]);

  const value = useMemo(
    () => ({
      cart,
      loading,
      busy,
      error,
      configured: isShopifyConfigured,
      addItem,
      changeQuantity,
      removeItem,
      checkout,
      clearError: () => setError(null),
    }),
    [cart, loading, busy, error, addItem, changeQuantity, removeItem, checkout],
  );

  return (
    <ShopifyCartContext.Provider value={value}>
      {children}
    </ShopifyCartContext.Provider>
  );
}

export function useShopifyCart() {
  const context = useContext(ShopifyCartContext);
  if (!context) {
    throw new Error("useShopifyCart must be used inside ShopifyCartProvider.");
  }
  return context;
}
