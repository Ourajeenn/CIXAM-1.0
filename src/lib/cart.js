import { useCallback, useEffect, useState } from 'react';
import { useCixamServices } from '../composition/CixamServicesContext.jsx';

export function useCart() {
  const { cart } = useCixamServices();
  const [state, setState] = useState({ items: null, error: '' });

  useEffect(() => {
    const refresh = () => {
      try {
        setState({ items: cart.read(), error: '' });
      } catch (error) {
        setState({
          items: null,
          error: error instanceof Error ? error.message : 'Le panier ne peut pas être chargé.',
        });
      }
    };

    refresh();
    return cart.subscribe(refresh);
  }, [cart]);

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
    addItem: (item) => cart.addItem(item),
    changeQuantity: (id, quantity) => update(() => cart.changeQuantity(id, quantity)),
    remove: (id) => update(() => cart.removeItem(id)),
  };
}
