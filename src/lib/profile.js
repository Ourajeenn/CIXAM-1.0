import { useCallback, useEffect, useState } from 'react';
import { useCixamServices } from '../composition/CixamServicesContext.jsx';

export { createEmptyProfile } from '../domain/profile.js';

export function useProfile() {
  const { profile } = useCixamServices();
  const [state, setState] = useState({ profile: null, error: '' });

  useEffect(() => {
    const refresh = () => {
      try {
        setState({ profile: profile.read(), error: '' });
      } catch (error) {
        setState({
          profile: null,
          error: error instanceof Error ? error.message : 'Le profil ne peut pas être chargé.',
        });
      }
    };

    refresh();
    return profile.subscribe(refresh);
  }, [profile]);

  const save = useCallback((changes) => {
    try {
      const next = profile.save(changes);
      setState({ profile: next, error: '' });
      return true;
    } catch (error) {
      setState({
        profile: null,
        error: error instanceof Error ? error.message : 'Le profil ne peut pas être enregistré.',
      });
      return false;
    }
  }, [profile]);

  return { ...state, save };
}
