import { useCallback, useEffect, useState } from 'react';

const storageKey = 'cixam.cart.v1';
const cartEventName = 'cixam:cart-updated';

function validateCart(items) {
  if (!Array.isArray(items) || items.length > 50 || !items.every((item) => (
    item
    && typeof item.id === 'string' && item.id.length > 0 && item.id.length <= 120
    && typeof item.name === 'string' && item.name.length > 0 && item.name.length <= 200
    && Number.isFinite(item.price)
    && item.price >= 0 && item.price <= 1_000_000
    && Number.isInteger(item.quantity)
    && item.quantity > 0 && item.quantity <= 99
    && ['EUR', 'USD', 'GBP'].includes(item.currency)
    && typeof item.image === 'string'
    && (() => {
      try {
        const image = new URL(item.image, window.location.origin);
        return image.origin === window.location.origin && image.pathname.startsWith('/assets/');
      } catch {
        return false;
      }
    })()
  ))) {
    throw new Error('Les données du panier sont invalides.');
  }
  return items;
}

export function readCart() {
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (stored === null) return [];
    return validateCart(JSON.parse(stored));
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('Le panier enregistré est illisible.');
    }
    throw error;
  }
}

function saveCart(items) {
  const validatedItems = validateCart(items);
  window.localStorage.setItem(storageKey, JSON.stringify(validatedItems));
  window.dispatchEvent(new Event(cartEventName));
  return validatedItems;
}

export function addCartItem(item) {
  const items = readCart();
  const existing = items.find((current) => current.id === item.id);
  const next = existing
    ? items.map((current) => (
      current.id === item.id
        ? { ...current, quantity: current.quantity + item.quantity }
        : current
    ))
    : [...items, item];
  return saveCart(next);
}

export function changeCartItemQuantity(id, quantity) {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    throw new Error('La quantité doit être comprise entre 1 et 99.');
  }
  return saveCart(readCart().map((item) => (
    item.id === id ? { ...item, quantity } : item
  )));
}

export function removeCartItem(id) {
  return saveCart(readCart().filter((item) => item.id !== id));
}

export function subscribeToCart(callback) {
  window.addEventListener(cartEventName, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(cartEventName, callback);
    window.removeEventListener('storage', callback);
  };
}

export function useCart() {
  const [state, setState] = useState({ items: null, error: '' });

  useEffect(() => {
    const refresh = () => {
      try {
        setState({ items: readCart(), error: '' });
      } catch (error) {
        setState({
          items: null,
          error: error instanceof Error ? error.message : 'Le panier ne peut pas être chargé.',
        });
      }
    };

    refresh();
    return subscribeToCart(refresh);
  }, []);

  const update = useCallback((operation) => {
    try {
      const items = operation();
      setState({ items, error: '' });
      return true;
    } catch (error) {
      setState({
        items: null,
        error: error instanceof Error ? error.message : 'Le panier ne peut pas être enregistré.',
      });
      return false;
    }
  }, []);

  return {
    ...state,
    changeQuantity: (id, quantity) => update(() => changeCartItemQuantity(id, quantity)),
    remove: (id) => update(() => removeCartItem(id)),
  };
}
