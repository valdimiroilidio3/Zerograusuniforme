"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CartSummary } from "@/lib/types";
import { cartLineSchema } from "@/lib/validation";
import { CART_LIMITS } from "@/lib/constants";

/**
 * Client cart state.
 *
 * The browser persists ONLY ids and quantities (`zg.cart.v1` in localStorage).
 * Names, prices, availability and totals are always fetched from
 * /api/cart, which resolves them against the database. If localStorage is
 * unavailable (private mode / quota), the cart still works for the session.
 */

const STORAGE_KEY = "zg.cart.v1";

export interface CartItemRef {
  productId: string;
  variantId: string | null;
  quantity: number;
}

interface CartContextValue {
  items: CartItemRef[];
  summary: CartSummary | null;
  isOpen: boolean;
  isLoading: boolean;
  error: string | null;
  lastAdded: { name: string; at: number } | null;
  count: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: CartItemRef) => void;
  setQuantity: (key: { productId: string; variantId: string | null }, quantity: number) => void;
  removeItem: (key: { productId: string; variantId: string | null }) => void;
  clearCart: () => void;
  refresh: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function readStored(): CartItemRef[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => {
        const result = cartLineSchema.safeParse(entry);
        return result.success ? result.data : null;
      })
      .filter((entry): entry is CartItemRef => entry !== null)
      .slice(0, CART_LIMITS.maxLines);
  } catch {
    return [];
  }
}

function persist(items: CartItemRef[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* storage may be blocked; cart remains in memory */
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItemRef[]>([]);
  const [summary, setSummary] = useState<CartSummary | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastAdded, setLastAdded] = useState<{ name: string; at: number } | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const requestId = useRef(0);

  // Hydrate from storage once on mount (keeps SSR markup deterministic).
  useEffect(() => {
    setItems(readStored());
    setHydrated(true);
  }, []);

  // Re-price against the server whenever the id/quantity set changes.
  useEffect(() => {
    if (!hydrated) return;
    persist(items);
    const current = ++requestId.current;

    if (items.length === 0) {
      setSummary(null);
      setError(null);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lines: items }),
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Não foi possível atualizar o carrinho.");
        return (await response.json()) as { cart: CartSummary };
      })
      .then((data) => {
        if (current !== requestId.current) return;
        setSummary(data.cart);
        setError(null);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (current !== requestId.current) return;
        setError("Sem ligação ao servidor. Os valores podem estar desatualizados.");
      })
      .finally(() => {
        if (current === requestId.current) setIsLoading(false);
      });

    return () => controller.abort();
  }, [items, hydrated]);

  // Close the drawer on Escape and lock scroll while open.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  const addItem = useCallback((item: CartItemRef) => {
    setItems((prev) => {
      const index = prev.findIndex(
        (line) => line.productId === item.productId && line.variantId === item.variantId,
      );
      if (index >= 0) {
        const next = [...prev];
        next[index] = {
          ...next[index],
          quantity: Math.min(next[index].quantity + item.quantity, CART_LIMITS.maxQuantityPerLine),
        };
        return next;
      }
      if (prev.length >= CART_LIMITS.maxLines) return prev;
      return [...prev, item];
    });
    setIsOpen(true);
  }, []);

  const setQuantity = useCallback(
    (key: { productId: string; variantId: string | null }, quantity: number) => {
      setItems((prev) =>
        prev
          .map((line) =>
            line.productId === key.productId && line.variantId === key.variantId
              ? { ...line, quantity: Math.max(1, Math.min(quantity, CART_LIMITS.maxQuantityPerLine)) }
              : line,
          )
          .filter((line) => line.quantity > 0),
      );
    },
    [],
  );

  const removeItem = useCallback((key: { productId: string; variantId: string | null }) => {
    setItems((prev) =>
      prev.filter(
        (line) => !(line.productId === key.productId && line.variantId === key.variantId),
      ),
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setSummary(null);
  }, []);

  const refresh = useCallback(() => {
    setItems((prev) => [...prev]);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      summary,
      isOpen,
      isLoading,
      error,
      lastAdded,
      count: items.reduce((acc, line) => acc + line.quantity, 0),
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem: (item) => {
        addItem(item);
        setLastAdded({ name: "", at: Date.now() });
      },
      setQuantity,
      removeItem,
      clearCart,
      refresh,
    }),
    [items, summary, isOpen, isLoading, error, lastAdded, addItem, setQuantity, removeItem, clearCart, refresh],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside <CartProvider>");
  return context;
}
