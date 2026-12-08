import { useCallback, useEffect, useState } from 'react';

const storageKey = 'cixam.profile.v1';
const profileEventName = 'cixam:profile-updated';

export function createEmptyProfile() {
  return {
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    phone: '',
    occupation: '',
    biography: '',
    avatar: '',
  };
}

function validateProfile(value) {
  const fields = createEmptyProfile();
  if (!value || typeof value !== 'object') {
    throw new Error('Les informations du profil sont invalides.');
  }

  for (const key of Object.keys(fields)) {
    if (typeof value[key] !== 'string' || value[key].length > (key === 'biography' ? 3000 : key === 'avatar' ? 2_800_000 : 200)) {
      throw new Error('Les informations du profil sont invalides.');
    }
  }
  if (
    value.avatar
    && !/^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/]+=*$/i.test(value.avatar)
  ) {
    throw new Error('Le format de la photo de profil est invalide.');
  }
  return Object.fromEntries(Object.keys(fields).map((key) => [key, value[key]]));
}

export function readProfile() {
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (stored === null) return createEmptyProfile();
    return validateProfile(JSON.parse(stored));
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('Le profil enregistré est illisible.');
    }
    throw error;
  }
}

export function updateProfile(changes) {
  const next = validateProfile({ ...readProfile(), ...changes });
  window.localStorage.setItem(storageKey, JSON.stringify(next));
  window.dispatchEvent(new Event(profileEventName));
  return next;
}

export function subscribeToProfile(callback) {
  window.addEventListener(profileEventName, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(profileEventName, callback);
    window.removeEventListener('storage', callback);
  };
}

export function useProfile() {
  const [state, setState] = useState({ profile: null, error: '' });

  useEffect(() => {
    const refresh = () => {
      try {
        setState({ profile: readProfile(), error: '' });
      } catch (error) {
        setState({
          profile: null,
          error: error instanceof Error ? error.message : 'Le profil ne peut pas être chargé.',
        });
      }
    };

    refresh();
    return subscribeToProfile(refresh);
  }, []);

  const save = useCallback((changes) => {
    try {
      const profile = updateProfile(changes);
      setState({ profile, error: '' });
      return true;
    } catch (error) {
      setState({
        profile: null,
        error: error instanceof Error ? error.message : 'Le profil ne peut pas être enregistré.',
      });
      return false;
    }
  }, []);

  return { ...state, save };
}
