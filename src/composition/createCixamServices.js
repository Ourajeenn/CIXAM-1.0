import { createCixamServices as createApplicationServices } from '../application/createCixamServices.js';
import { validateCart } from '../domain/cart.js';
import { createEmptyProgress, validateProgress } from '../domain/learnerProgress.js';
import { createEmptyProfile, validateProfile } from '../domain/profile.js';
import { createJsonLocalStorageRepository } from '../adapters/storage/createJsonLocalStorageRepository.js';

function mapSyntaxError(message) {
  return (error) => (
    error instanceof SyntaxError ? new Error(message) : error
  );
}

export function createBrowserStorageServices(windowRef) {
  const storage = {
    getItem: (key) => windowRef.localStorage.getItem(key),
    setItem: (key, value) => windowRef.localStorage.setItem(key, value),
  };
  const repositoryOptions = {
    storage,
    eventTarget: windowRef,
    createEvent: (name) => new windowRef.Event(name),
  };

  const cartRepository = createJsonLocalStorageRepository({
    ...repositoryOptions,
    key: 'cixam.cart.v1',
    eventName: 'cixam:cart-updated',
    validate: (value) => validateCart(value, windowRef.location.origin),
    emptyValue: () => [],
    readError: mapSyntaxError('Le panier enregistré est illisible.'),
  });

  const progressRepository = createJsonLocalStorageRepository({
    ...repositoryOptions,
    key: 'cixam.learner-progress.v1',
    eventName: 'cixam:learner-progress-updated',
    validate: validateProgress,
    emptyValue: createEmptyProgress,
    readError: () => new Error('Impossible de lire la progression enregistrée. Les données locales sont illisibles.'),
  });

  const profileRepository = createJsonLocalStorageRepository({
    ...repositoryOptions,
    key: 'cixam.profile.v1',
    eventName: 'cixam:profile-updated',
    validate: validateProfile,
    emptyValue: createEmptyProfile,
    readError: mapSyntaxError('Le profil enregistré est illisible.'),
  });

  return createApplicationServices({
    cartRepository,
    progressRepository,
    profileRepository,
    origin: windowRef.location.origin,
  });
}
