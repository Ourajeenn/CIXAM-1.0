import assert from 'node:assert/strict';
import test from 'node:test';
import { createCixamServices } from './createCixamServices.js';

function createMemoryRepository(initialValue) {
  let value = initialValue;
  return {
    read: () => value,
    write: (next) => {
      value = next;
      return next;
    },
    subscribe: () => () => {},
  };
}

function createServices({ cart = [], progress, profile } = {}) {
  return createCixamServices({
    cartRepository: createMemoryRepository(cart),
    progressRepository: createMemoryRepository(progress ?? {
      version: 1,
      selectedParcours: '',
      reviewedThemes: [],
      attempts: [],
      mistakeQuestionIds: [],
    }),
    profileRepository: createMemoryRepository(profile ?? {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      phone: '',
      occupation: '',
      biography: '',
      avatar: '',
    }),
    origin: 'https://cixam.example',
  });
}

const item = {
  id: 'formation',
  name: 'Formation',
  price: 25,
  currency: 'EUR',
  quantity: 1,
  image: 'https://cixam.example/assets/img/course/formation.png',
};

test('cart use cases combine matching items and reject invalid quantities', () => {
  const { cart } = createServices();

  cart.addItem(item);
  assert.equal(cart.addItem({ ...item, quantity: 2 })[0].quantity, 3);
  assert.throws(() => cart.changeQuantity('formation', 100), /quantité/);
  assert.equal(cart.read()[0].quantity, 3);
});

test('cart use cases reject images outside the configured origin', () => {
  const { cart } = createServices();

  assert.throws(
    () => cart.addItem({ ...item, image: 'https://external.example/assets/image.png' }),
    /données du panier sont invalides/,
  );
  assert.deepEqual(cart.read(), []);
});

test('profile and progress use cases validate updates before persistence', () => {
  const { profile, progress } = createServices();

  assert.deepEqual(profile.save({ firstName: 'Ada', unexpected: 'ignored' }), {
    firstName: 'Ada',
    lastName: '',
    username: '',
    email: '',
    phone: '',
    occupation: '',
    biography: '',
    avatar: '',
  });
  assert.throws(
    () => progress.update((current) => ({ ...current, version: 2 })),
    /progression CIXAM sont invalides/,
  );
  assert.equal(progress.read().version, 1);
});
