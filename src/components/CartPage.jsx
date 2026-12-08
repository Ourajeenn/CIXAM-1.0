import { useCart } from '../lib/cart.js';

const currencyNames = {
  EUR: 'EUR',
  GBP: 'GBP',
  USD: 'USD',
};

function formatPrice(amount, currency) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: currencyNames[currency] || 'EUR',
  }).format(amount);
}

export default function CartPage() {
  const { items, error, changeQuantity, remove } = useCart();
  const totalQuantity = items?.reduce((total, item) => total + item.quantity, 0) ?? 0;
  const currency = items?.[0]?.currency || 'EUR';
  const subtotal = items?.reduce((total, item) => total + item.price * item.quantity, 0) ?? 0;

  return (
    <section className="tp-cart-area pt-100 pb-100 cixam-cart-page">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <div className="tp-dashboard-section">
              <p className="cixam-cart-eyebrow">Votre sélection</p>
              <h1 className="tp-dashboard-title">Mon panier</h1>
              <p className="cixam-cart-description">
                {totalQuantity} article{totalQuantity === 1 ? '' : 's'} dans votre panier.
              </p>
            </div>
            {error && <p className="cixam-cart-error" role="alert">{error}</p>}
            {items === null ? (
              !error && <p role="status">Chargement du panier…</p>
            ) : items.length === 0 ? (
              <div className="cixam-cart-empty">
                <h2>Votre panier est vide</h2>
                <p>Les articles que vous ajouterez apparaîtront ici.</p>
                <a className="tp-btn" href="/shop-grid.html">Découvrir la boutique</a>
              </div>
            ) : (
              <>
                <div className="cixam-cart-table-wrap">
                  <table className="cixam-cart-table">
                    <thead>
                      <tr>
                        <th scope="col">Produit</th>
                        <th scope="col">Prix</th>
                        <th scope="col">Quantité</th>
                        <th scope="col">Sous-total</th>
                        <th scope="col"><span className="cixam-visually-hidden">Actions</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <div className="cixam-cart-product">
                              <img src={item.image} alt="" />
                              <a href="/shop-details.html">{item.name}</a>
                            </div>
                          </td>
                          <td>{formatPrice(item.price, item.currency)}</td>
                          <td>
                            <div className="cixam-cart-quantity" aria-label={`Quantité : ${item.quantity}`}>
                              <button
                                type="button"
                                aria-label={`Diminuer la quantité de ${item.name}`}
                                disabled={item.quantity <= 1}
                                onClick={() => changeQuantity(item.id, item.quantity - 1)}
                              >
                                −
                              </button>
                              <span>{item.quantity}</span>
                              <button
                                type="button"
                                aria-label={`Augmenter la quantité de ${item.name}`}
                                disabled={item.quantity >= 99}
                                onClick={() => changeQuantity(item.id, item.quantity + 1)}
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td>{formatPrice(item.price * item.quantity, item.currency)}</td>
                          <td>
                            <button
                              type="button"
                              className="cixam-cart-remove"
                              aria-label={`Supprimer ${item.name} du panier`}
                              onClick={() => remove(item.id)}
                            >
                              Supprimer
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="cixam-cart-summary">
                  <p><span>Sous-total</span><strong>{formatPrice(subtotal, currency)}</strong></p>
                  <p><span>Total</span><strong>{formatPrice(subtotal, currency)}</strong></p>
                  <a className="tp-btn" href="/checkout.html">Continuer vers le paiement</a>
                </div>
              </>
            )}
            <p className="cixam-cart-notice">
              {error
                ? 'Le panier n’a pas pu être lu ou enregistré dans ce navigateur.'
                : 'Le panier est enregistré dans ce navigateur.'}{' '}
              Le paiement en ligne n’est pas encore configuré.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}