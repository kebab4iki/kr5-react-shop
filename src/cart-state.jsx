import { useLanguage } from './language';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { productsById } from './shop';

const storageKey = 'corekit.cart.v1';
export const maxCartQuantity = 99;
const CartContext = createContext(null);

function readCart() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(storageKey));
    if (!Array.isArray(stored)) return new Map();
    return new Map(stored.filter((entry) => Array.isArray(entry) && productsById.has(entry[0])
      && Number.isInteger(entry[1]) && entry[1] > 0 && entry[1] <= maxCartQuantity));
  } catch {
    return null;
  }
}

export function CartProvider({ children }) {
  const [quantities, setQuantities] = useState(() => readCart() ?? new Map());
  const pending = useRef(quantities);
  const writable = useRef(true);

  useEffect(() => {
    function syncCart(event) {
      if (!writable.current || (event.type === 'storage' && event.key !== null && event.key !== storageKey)) return;
      const stored = readCart();
      if (stored) {
        pending.current = stored;
        setQuantities(stored);
      }
    }
    window.addEventListener('storage', syncCart);
    window.addEventListener('pageshow', syncCart);
    return () => {
      window.removeEventListener('storage', syncCart);
      window.removeEventListener('pageshow', syncCart);
    };
  }, []);

  function updateCart(change) {
    const next = new Map((writable.current && readCart()) || pending.current);
    change(next);
    pending.current = next;
    setQuantities(next);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify([...next]));
      writable.current = true;
    } catch {
      writable.current = false;
    }
  }

  function changeQuantity(id, amount) {
    if (!productsById.has(id)) return;
    updateCart((next) => {
      const quantity = (next.get(id) ?? 0) + amount;
      if (quantity <= 0) next.delete(id);
      else next.set(id, Math.min(maxCartQuantity, quantity));
    });
  }

  function removeFromCart(id) {
    updateCart((next) => next.delete(id));
  }

  function completeOrder(orderedQuantities) {
    updateCart((next) => {
      for (const [id, quantity] of orderedQuantities) {
        const remaining = (next.get(id) ?? 0) - quantity;
        if (remaining > 0) next.set(id, remaining);
        else next.delete(id);
      }
    });
  }

  return <CartContext.Provider value={{ quantities, changeQuantity, removeFromCart, completeOrder }}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}

export function CartIcon() {
  return (
    <svg className="cart-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 4h3l2.2 11h11l2.3-7H6.4" />
      <circle cx="9" cy="19" r="1" /><circle cx="18" cy="19" r="1" />
    </svg>
  );
}

export function AddToCart({ product, primary = false }) {
  const { t } = useLanguage();
  const { quantities, changeQuantity } = useCart();
  const quantity = quantities.get(product.id) ?? 0;
  const maximum = quantity >= maxCartQuantity;
  return (
    <button className={`button ${primary ? 'button--primary' : 'button--quiet'}`} type="button" disabled={maximum}
      aria-label={`${maximum ? t('В корзине 99', '99 in cart') : t('В корзину', 'Add to cart')}: ${product.name}`} onClick={() => changeQuantity(product.id, 1)}>
      {maximum ? t('В корзине 99', '99 in cart') : quantity ? t(`В корзину · ${quantity}`, `Add to cart · ${quantity}`) : t('В корзину', 'Add to cart')}
    </button>
  );
}
