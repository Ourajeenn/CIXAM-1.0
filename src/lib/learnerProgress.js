import { useCallback, useEffect, useState } from 'react';
import { useCixamServices } from '../composition/CixamServicesContext.jsx';

export { createEmptyProgress } from '../domain/learnerProgress.js';

export function useLearnerProgress() {
  const { progress } = useCixamServices();
  const [state, setState] = useState({ progress: null, error: '' });

  useEffect(() => {
    const refresh = () => {
      try {
        setState({ progress: progress.read(), error: '' });
      } catch (error) {
        setState({
          progress: null,
          error: error instanceof Error ? error.message : 'La progression ne peut pas être chargée.',
        });
      }
    };

    refresh();
    return progress.subscribe(refresh);
  }, [progress]);

  const update = useCallback((change) => {
    try {
      const next = progress.update(change);
      setState({ progress: next, error: '' });
      return true;
    } catch (error) {
      setState({
        progress: null,
        error: error instanceof Error ? error.message : 'La progression ne peut pas être enregistrée.',
      });
      return false;
    }
  }, [progress]);

  return { ...state, update };
}
