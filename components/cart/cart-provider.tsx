"use client";

import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

import { Icon } from "@/components/ui/icons";
import { formatPrice } from "@/lib/format";
import type { CartItem, Product } from "@/lib/types";

type AddableProduct = Pick<
  Product,
  "id" | "slug" | "name" | "image" | "price" | "stock"
>;

type ToastState = {
  title: string;
  message: string;
} | null;

type CartContextValue = {
  items: CartItem[];
  hydrated: boolean;
  isOpen: boolean;
  itemCount: number;
  subtotal: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: AddableProduct, quantity?: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
  notify: (title: string, message: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "sanmelvin.cart.v1";

function parseStoredCart(value: string | null): CartItem[] {
  if (!value) return [];

  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is CartItem =>
        Boolean(
          item &&
            typeof item.id === "number" &&
            typeof item.name === "string" &&
            typeof item.price === "number" &&
            typeof item.quantity === "number" &&
            item.quantity > 0,
        ),
    );
  } catch {
    return [];
  }
}

const EMPTY_CART: CartItem[] = [];
const cartListeners = new Set<() => void>();
let cartSnapshot: CartItem[] | null = null;

function getCartSnapshot(): CartItem[] {
  if (cartSnapshot !== null) return cartSnapshot;
  if (typeof window === "undefined") return EMPTY_CART;

  cartSnapshot = parseStoredCart(window.localStorage.getItem(STORAGE_KEY));
  return cartSnapshot;
}

function getServerCartSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function emitCartChange() {
  cartListeners.forEach((listener) => listener());
}

function subscribeToCart(listener: () => void) {
  cartListeners.add(listener);

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    cartSnapshot = parseStoredCart(event.newValue);
    emitCartChange();
  };

  window.addEventListener("storage", handleStorage);
  return () => {
    cartListeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function writeCart(next: CartItem[]) {
  cartSnapshot = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Keep the in-memory cart when storage is unavailable.
  }
  emitCartChange();
}

function subscribeToHydration() {
  return () => {};
}

function getHydrated() {
  return true;
}

function getServerHydrated() {
  return false;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    getServerCartSnapshot,
  );
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    getHydrated,
    getServerHydrated,
  );
  const [isOpen, setIsOpen] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  const updateItems = useCallback(
    (updater: (current: CartItem[]) => CartItem[]) => {
      writeCart(updater(getCartSnapshot()));
    },
    [],
  );

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const notify = useCallback((title: string, message: string) => {
    setToast({ title, message });
  }, []);

  const addItem = useCallback(
    (product: AddableProduct, quantity = 1) => {
      updateItems((current) => {
        const existing = current.find((item) => item.id === product.id);
        const nextQuantity = Math.min(
          (existing?.quantity ?? 0) + quantity,
          Math.max(product.stock, 1),
        );

        if (existing) {
          return current.map((item) =>
            item.id === product.id
              ? { ...item, quantity: nextQuantity, stock: product.stock }
              : item,
          );
        }

        return [
          ...current,
          {
            id: product.id,
            slug: product.slug,
            name: product.name,
            image: product.image,
            price: product.price,
            stock: product.stock,
            quantity: Math.min(quantity, Math.max(product.stock, 1)),
          },
        ];
      });

      setToast({
        title: "Agregado al carrito",
        message: product.name,
      });
    },
    [updateItems],
  );

  const updateQuantity = useCallback(
    (productId: number, quantity: number) => {
      if (quantity <= 0) {
        updateItems((current) =>
          current.filter((item) => item.id !== productId),
        );
        return;
      }

      updateItems((current) =>
        current.map((item) =>
          item.id === productId
            ? {
                ...item,
                quantity: Math.min(quantity, Math.max(item.stock, 1)),
              }
            : item,
        ),
      );
    },
    [updateItems],
  );

  const removeItem = useCallback(
    (productId: number) => {
      updateItems((current) =>
        current.filter((item) => item.id !== productId),
      );
    },
    [updateItems],
  );

  const clearCart = useCallback(() => {
    updateItems(() => []);
  }, [updateItems]);

  const subtotal = useMemo(
    () =>
      items.reduce(
        (total, item) => total + item.price * item.quantity,
        0,
      ),
    [items],
  );

  const itemCount = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      hydrated,
      isOpen,
      itemCount,
      subtotal,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      notify,
    }),
    [
      items,
      hydrated,
      isOpen,
      itemCount,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      notify,
    ],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      {toast ? (
        <div
          className="fixed inset-x-4 bottom-5 z-[110] mx-auto flex w-auto max-w-md items-center gap-3 rounded-2xl border border-line bg-white p-3.5 shadow-[0_22px_60px_-20px_rgba(11,47,74,0.35)] sm:inset-x-auto sm:right-6 sm:mx-0"
          role="status"
          aria-live="polite"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
            <Icon name="check" size={19} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold text-navy">{toast.title}</p>
            <p className="mt-0.5 line-clamp-1 text-[11px] text-muted">
              {toast.message} · {formatPrice(subtotal)}
            </p>
          </div>
          <Link
            href="/carrito"
            onClick={() => setToast(null)}
            className="shrink-0 rounded-lg bg-navy px-3 py-2 text-[11px] font-bold text-white transition hover:bg-brand"
          >
            Ver carrito
          </Link>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-muted transition hover:bg-mist hover:text-ink"
            aria-label="Cerrar notificación"
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      ) : null}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart debe usarse dentro de CartProvider.");
  }

  return context;
}
