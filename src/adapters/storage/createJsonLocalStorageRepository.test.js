import assert from 'node:assert/strict';
import test from 'node:test';
import { createJsonLocalStorageRepository } from './createJsonLocalStorageRepository.js';

function createEventTarget() {
  const listeners = new Map();
  return {
    addEventListener(name, callback) {
      const callbacks = listeners.get(name) ?? new Set();
      callbacks.add(callback);
      listeners.set(name, callbacks);
    },
    removeEventListener(name, callback) {
      listeners.get(name)?.delete(callback);
    },
    dispatchEvent(event) {
      for (const callback of listeners.get(event.type) ?? []) callback(event);
    },
  };
}

test('JSON repository validates reads and publishes changes through its injected port', () => {
  const values = new Map();
  const eventTarget = createEventTarget();
  let notifications = 0;
  const repository = createJsonLocalStorageRepository({
    storage: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    },
    eventTarget,
    createEvent: (type) => ({ type }),
    key: 'profile',
    eventName: 'profile-updated',
    validate: (value) => {
      if (!value || typeof value.name !== 'string') throw new Error('Invalid profile');
      return value;
    },
    emptyValue: () => ({ name: '' }),
  });
  const unsubscribe = repository.subscribe(() => { notifications += 1; });

  assert.deepEqual(repository.read(), { name: '' });
  assert.deepEqual(repository.write({ name: 'Ada' }), { name: 'Ada' });
  assert.deepEqual(repository.read(), { name: 'Ada' });
  assert.equal(notifications, 1);
  unsubscribe();
  repository.write({ name: 'Grace' });
  assert.equal(notifications, 1);
});

test('JSON repository surfaces parse, validation and storage failures', () => {
  const repository = createJsonLocalStorageRepository({
    storage: {
      getItem: () => '{',
      setItem: () => { throw new Error('Storage unavailable'); },
    },
    eventTarget: createEventTarget(),
    createEvent: (type) => ({ type }),
    key: 'profile',
    eventName: 'profile-updated',
    validate: (value) => {
      if (!value || typeof value.name !== 'string') throw new Error('Invalid profile');
      return value;
    },
    emptyValue: () => ({}),
    readError: (error) => new Error(`Read failed: ${error.message}`),
  });

  assert.throws(() => repository.read(), /Read failed:/);
  assert.throws(() => repository.write({}), /Invalid profile/);
  assert.throws(() => repository.write({ name: 'Ada' }), /Storage unavailable/);
});
