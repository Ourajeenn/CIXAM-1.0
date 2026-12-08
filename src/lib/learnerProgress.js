import { useCallback, useEffect, useState } from 'react';

const storageKey = 'cixam.learner-progress.v1';
const progressEventName = 'cixam:learner-progress-updated';

export function createEmptyProgress() {
  return {
    version: 1,
    selectedParcours: '',
    reviewedThemes: [],
    attempts: [],
    mistakeQuestionIds: [],
  };
}

function validateProgress(value) {
  if (
    !value
    || value.version !== 1
    || typeof value.selectedParcours !== 'string' || value.selectedParcours.length > 120
    || !Array.isArray(value.reviewedThemes) || value.reviewedThemes.length > 20
    || !Array.isArray(value.attempts) || value.attempts.length > 500
    || !Array.isArray(value.mistakeQuestionIds) || value.mistakeQuestionIds.length > 500
  ) {
    throw new Error('Les données de progression CIXAM sont invalides.');
  }

  const attemptsAreValid = value.attempts.every((attempt) => (
    attempt
    && typeof attempt.id === 'string' && attempt.id.length <= 120
    && typeof attempt.mode === 'string' && attempt.mode.length <= 80
    && Number.isFinite(attempt.score)
    && Number.isFinite(attempt.total)
    && typeof attempt.completedAt === 'string' && attempt.completedAt.length <= 80
    && Array.isArray(attempt.mistakeQuestionIds) && attempt.mistakeQuestionIds.length <= 100
  ));
  if (!attemptsAreValid) {
    throw new Error('Les résultats enregistrés dans la progression CIXAM sont invalides.');
  }

  return value;
}

export function readLearnerProgress() {
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (stored === null) return createEmptyProgress();
    return validateProgress(JSON.parse(stored));
  } catch {
    throw new Error('Impossible de lire la progression enregistrée. Les données locales sont illisibles.');
  }
}

export function updateLearnerProgress(update) {
  const next = validateProgress(update(readLearnerProgress()));
  window.localStorage.setItem(storageKey, JSON.stringify(next));
  window.dispatchEvent(new Event(progressEventName));
  return next;
}

export function subscribeToLearnerProgress(callback) {
  window.addEventListener(progressEventName, callback);
  window.addEventListener('storage', callback);

  return () => {
    window.removeEventListener(progressEventName, callback);
    window.removeEventListener('storage', callback);
  };
}

export function useLearnerProgress() {
  const [state, setState] = useState({ progress: null, error: '' });

  useEffect(() => {
    const refresh = () => {
      try {
        setState({ progress: readLearnerProgress(), error: '' });
      } catch (error) {
        setState({
          progress: null,
          error: error instanceof Error ? error.message : 'La progression ne peut pas être chargée.',
        });
      }
    };

    refresh();
    return subscribeToLearnerProgress(refresh);
  }, []);

  const update = useCallback((change) => {
    try {
      const progress = updateLearnerProgress(change);
      setState({ progress, error: '' });
      return true;
    } catch (error) {
      setState({
        progress: null,
        error: error instanceof Error ? error.message : 'La progression ne peut pas être enregistrée.',
      });
      return false;
    }
  }, []);

  return { ...state, update };
}
