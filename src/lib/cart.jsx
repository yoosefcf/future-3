import { createContext, useContext, useEffect, useState } from 'react';
import { addCartItem, clearCart, getCart, removeCartItem, updateCartItem } from './api';
import { useSession } from './session';

const KEY = 'fm-cart';
const CartContext = createContext(null);

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function lineFromProduct(product, quantity) {
  return {
    id: product._id || product.reference || product.id || '',
    reference: product.reference || '',
    name: product.name || '',
    manufacturer: product.manufacturer || '',
    image: (product.images || [])[0]?.url || '',
    quantity,
  };
}

function lineFromServer(line) {
  const product = line.product && typeof line.product === 'object' ? line.product : {};
  return {
    id: product._id || product.id || line.productId || (typeof line.product === 'string' ? line.product : '') || line.id || '',
    reference: product.reference || line.reference || '',
    name: product.name || line.name || '',
    manufacturer: product.manufacturer || '',
    image: (product.images || [])[0]?.url || '',
    quantity: Number(line.quantity) > 0 ? Number(line.quantity) : 1,
  };
}

export function CartProvider({ children }) {
  const { user, write } = useSession();
  const [items, setItems] = useState(readCart);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  useEffect(() => {
    if (!user) return;
    write(getCart)
      .then(({ data }) => {
        const lines = data && Array.isArray(data.items) ? data.items : null;
        if (lines && lines.length) setItems(lines.map(lineFromServer).filter((line) => line.id));
      })
      .catch(() => {});
  }, [user, write]);

  function add(product, quantity = 1) {
    const line = lineFromProduct(product, quantity);
    if (!line.id) return;
    setItems((current) => {
      const found = current.find((item) => item.id === line.id);
      if (found) {
        return current.map((item) => (item.id === line.id ? { ...item, quantity: Math.min(99, item.quantity + quantity) } : item));
      }
      return [...current, line];
    });
    if (user) write(addCartItem, { product: line.id, productId: line.id, quantity }).catch(() => {});
  }

  function setQuantity(id, quantity) {
    const next = Math.max(1, Math.min(99, Number(quantity) || 1));
    setItems((current) => current.map((item) => (item.id === id ? { ...item, quantity: next } : item)));
    if (user) write(updateCartItem, id, next).catch(() => {});
  }

  function remove(id) {
    setItems((current) => current.filter((item) => item.id !== id));
    if (user) write(removeCartItem, id).catch(() => {});
  }

  function clear() {
    setItems([]);
    if (user) write(clearCart).catch(() => {});
  }

  const count = items.reduce((total, item) => total + item.quantity, 0);

  return <CartContext.Provider value={{ items, count, add, setQuantity, remove, clear }}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
