export function createEmptyProgress() {
  return {
    version: 1,
    selectedParcours: '',
    reviewedThemes: [],
    attempts: [],
    mistakeQuestionIds: [],
  };
}

export function validateProgress(value) {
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
