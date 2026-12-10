export function createJsonLocalStorageRepository({
  storage,
  eventTarget,
  createEvent,
  key,
  eventName,
  validate,
  emptyValue,
  readError,
}) {
  return {
    read() {
      try {
        const stored = storage.getItem(key);
        return stored === null ? emptyValue() : validate(JSON.parse(stored));
      } catch (error) {
        if (readError) throw readError(error);
        throw error;
      }
    },
    write(value) {
      const validated = validate(value);
      storage.setItem(key, JSON.stringify(validated));
      eventTarget.dispatchEvent(createEvent(eventName));
      return validated;
    },
    subscribe(callback) {
      eventTarget.addEventListener(eventName, callback);
      eventTarget.addEventListener('storage', callback);
      return () => {
        eventTarget.removeEventListener(eventName, callback);
        eventTarget.removeEventListener('storage', callback);
      };
    },
  };
}
