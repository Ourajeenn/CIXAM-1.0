import { useCart } from '../lib/cart.js';

export function CartCount() {
  const { items, error } = useCart();
  const count = items?.reduce((total, item) => total + item.quantity, 0) ?? 0;

  return (
    <i aria-label={error || `${count} article${count === 1 ? '' : 's'} dans le panier`}>
      {count}
    </i>
  );
}

export function CartHeaderLink() {
  const { items, error } = useCart();
  const count = items?.reduce((total, item) => total + item.quantity, 0) ?? 0;

  return (
    <a className="cixam-learning-cart" href="/cart.html" aria-label={error || `Panier, ${count} article${count === 1 ? '' : 's'}`}>
      <svg width="20" height="22" viewBox="0 0 20 22" fill="none" aria-hidden="true">
        <path d="M5.87 20.5h8.35c3.07 0 5.42-1.11 4.75-5.57l-.78-6.04c-.41-2.22-1.83-3.07-3.08-3.07H4.94c-1.26 0-2.6.92-3.07 3.07l-.78 6.04c-.57 3.96 1.72 5.57 4.78 5.57Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M5.73 5.6a4.32 4.32 0 0 1 8.66 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span>{count}</span>
    </a>
  );
}
