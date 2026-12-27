import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { services, type ServiceItem } from '@/data/services';
import { useAuth } from './AuthContext';

type CartItem = ServiceItem & {
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  isCartOpen: boolean;
  totalQuantity: number;
  fixedSubtotal: number;
  quoteItemCount: number;
  addItem: (service: ServiceItem) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  setCartOpen: (open: boolean) => void;
};

const STORAGE_KEY = 'dequan-cart';
const GUEST_ID_KEY = 'dequan-guest-id';
const OWNER_ADMIN_EMAIL = 'ginji7579@gmail.com';

// 沒登入的客人用瀏覽器產生的訪客代號同步購物車，商家後台看得到並顯示 IP。
export function getGuestId(): string {
  try {
    let id = window.localStorage.getItem(GUEST_ID_KEY) || '';
    if (!/^guest-[A-Za-z0-9-]{16,64}$/.test(id)) {
      id = `guest-${window.crypto?.randomUUID ? window.crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36)}`;
      window.localStorage.setItem(GUEST_ID_KEY, id);
    }
    return id;
  } catch {
    return '';
  }
}
const CartContext = createContext<CartContextValue | undefined>(undefined);

function getInitialItems(): CartItem[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const parsedItems = stored ? JSON.parse(stored) : [];

    return parsedItems
      .map((storedItem: { id: string; quantity: number }) => {
        const service = services.find((item) => item.id === storedItem.id);
        return service
          ? {
              ...service,
              quantity: Math.max(1, Math.min(Number(storedItem.quantity) || 1, 99)),
            }
          : null;
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>(getInitialItems);
  const [isCartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    const storedItems = items.map(({ id, quantity }) => ({ id, quantity }));
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(storedItems));
  }, [items]);

  // 把購物車同步到伺服器，商家後台「客人購物車」才看得到誰放了什麼。
  // 登入客人用會員身分；沒登入用訪客代號，IP 由伺服器取得。
  // 主要管理員自己的購物車不同步、也不顯示。
  useEffect(() => {
    const timer = window.setTimeout(async () => {
      try {
        const guestId = getGuestId();
        const syncItems = items.map(({ id, quantity }) => ({ id, quantity }));
        const post = (body: unknown, token?: string) =>
          fetch('/api/cart-sync', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify(body),
            keepalive: true,
          }).catch(() => undefined);
        if (user) {
          // 登入後清掉先前的訪客購物車，避免後台重複顯示同一個人。
          if (guestId) await post({ guestId, items: [] });
          if ((user.email || '').toLowerCase() === OWNER_ADMIN_EMAIL) return;
          const token = await user.getIdToken().catch(() => '');
          if (token) await post({ guestId, displayName: user.displayName || '', items: syncItems }, token);
        } else if (guestId) {
          await post({ guestId, items: syncItems });
        }
      } catch (err) {
        console.warn('購物車同步失敗:', err);
      }
    }, 600);
    return () => window.clearTimeout(timer);
  }, [items, user]);

  const value = useMemo<CartContextValue>(() => {
    const totalQuantity = items.reduce((total, item) => total + item.quantity, 0);
    const fixedSubtotal = items.reduce(
      (total, item) => total + (item.price ? item.price * item.quantity : 0),
      0
    );
    const quoteItemCount = items.filter((item) => !item.price).length;

    return {
      items,
      isCartOpen,
      totalQuantity,
      fixedSubtotal,
      quoteItemCount,
      addItem: (service) => {
        setItems((currentItems) => {
          const existingItem = currentItems.find((item) => item.id === service.id);

          if (existingItem) {
            return currentItems.map((item) =>
              item.id === service.id
                ? { ...item, quantity: Math.min(item.quantity + 1, 99) }
                : item
            );
          }

          return [...currentItems, { ...service, quantity: 1 }];
        });
      },
      updateQuantity: (id, quantity) => {
        setItems((currentItems) =>
          currentItems
            .map((item) =>
              item.id === id
                ? { ...item, quantity: Math.max(1, Math.min(quantity, 99)) }
                : item
            )
            .filter((item) => item.quantity > 0)
        );
      },
      removeItem: (id) => {
        setItems((currentItems) => currentItems.filter((item) => item.id !== id));
      },
      clearCart: () => setItems([]),
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
      setCartOpen,
    };
  }, [isCartOpen, items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }

  return context;
}
