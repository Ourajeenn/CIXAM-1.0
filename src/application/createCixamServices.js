import { validateCart } from '../domain/cart.js';
import { createEmptyProgress, validateProgress } from '../domain/learnerProgress.js';
import { createEmptyProfile, validateProfile } from '../domain/profile.js';

export function createCixamServices({ cartRepository, progressRepository, profileRepository, origin }) {
  const cart = {
    read: () => validateCart(cartRepository.read(), origin),
    subscribe: cartRepository.subscribe,
    addItem(item) {
      const items = cart.read();
      const existing = items.find((current) => current.id === item.id);
      const next = existing
        ? items.map((current) => (
          current.id === item.id
            ? { ...current, quantity: current.quantity + item.quantity }
            : current
        ))
        : [...items, item];
      return cartRepository.write(validateCart(next, origin));
    },
    changeQuantity(id, quantity) {
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
        throw new Error('La quantité doit être comprise entre 1 et 99.');
      }
      const next = cart.read().map((item) => (
        item.id === id ? { ...item, quantity } : item
      ));
      return cartRepository.write(validateCart(next, origin));
    },
    removeItem(id) {
      const next = cart.read().filter((item) => item.id !== id);
      return cartRepository.write(validateCart(next, origin));
    },
  };

  const progress = {
    read: () => validateProgress(progressRepository.read()),
    subscribe: progressRepository.subscribe,
    update(change) {
      const next = validateProgress(change(progress.read()));
      return progressRepository.write(next);
    },
  };

  const profile = {
    read: () => validateProfile(profileRepository.read()),
    subscribe: profileRepository.subscribe,
    save(changes) {
      const next = validateProfile({ ...profile.read(), ...changes });
      return profileRepository.write(next);
    },
  };

  return {
    cart,
    progress,
    profile,
    createEmptyProgress,
    createEmptyProfile,
  };
}
