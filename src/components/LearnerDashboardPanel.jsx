import { useEffect } from 'react';
import { civicsThemes, getQuestionById, getThemeBySlug, parcoursOptions } from '../content/learningContent.js';
import { useLearnerProgress } from '../lib/learnerProgress.js';

function FactCard({ label, value, icon, tone }) {
  return (
    <div className="col-xl-3 col-lg-3 col-md-6">
      <div className="tp-fact-item d-flex align-items-center justify-content-between">
        <div className="tp-fact-content">
          <h4 className="tp-fact-count">{value}</h4>
          <span>{label}</span>
        </div>
        <div className="tp-fact-icon">
          <span className={tone}>
            <img src={`/assets/img/dashboard/icon/fact/${icon}`} alt="" />
          </span>
        </div>
      </div>
    </div>
  );
}

function DashboardPanel({ title, children, id }) {
  return (
    <div className="col-lg-6 mb-30" id={id}>
      <section className="tp-dashboard-tab h-100">
        <h3 className="tp-dashboard-tab-title">{title}</h3>
        <div className="tp-dashboard-tab-list">{children}</div>
      </section>
    </div>
  );
}

function formatAttemptDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date inconnue'
    : new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(date);
}

function getAttemptLabel(attempt) {
  if (attempt.theme) return getThemeBySlug(attempt.theme)?.label || 'QCM par thème';

  const labels = {
    test: 'Test de niveau',
    exam: 'Examen blanc',
    random: 'Questions aléatoires',
  };
  return labels[attempt.mode] || attempt.mode;
}

export default function LearnerDashboardPanel() {
  const { progress, error, update } = useLearnerProgress();

  useEffect(() => {
    if (window.location.hash === '#erreurs') {
      requestAnimationFrame(() => document.getElementById('erreurs')?.scrollIntoView());
    }
  }, []);

  if (!progress) {
    return error
      ? <p className="alert alert-danger" role="alert">La progression n’a pas pu être chargée : {error}</p>
      : <p role="status">Chargement de votre progression…</p>;
  }

  const totalAnswers = progress.attempts.reduce((sum, attempt) => sum + attempt.total, 0);
  const average = progress.attempts.length
    ? Math.round(
      progress.attempts.reduce((sum, attempt) => (
        sum + (attempt.total > 0 ? attempt.score / attempt.total : 0)
      ), 0) / progress.attempts.length * 100,
    )
    : 0;
  const selectedParcours = parcoursOptions.find((option) => option.slug === progress.selectedParcours);
  const recentAttempts = [...progress.attempts].reverse().slice(0, 5);
  const mistakes = progress.mistakeQuestionIds
    .map((questionId) => getQuestionById(questionId))
    .filter(Boolean);

  return (
    <section className="tp-fact-wrapper cixam-learner-dashboard">
      {error && <p className="alert alert-danger" role="alert">La progression n’a pas pu être enregistrée : {error}</p>}
      <div className="row">
        <div className="col-12">
          <div className="tp-dashboard-section">
            <h2 className="tp-dashboard-title">Mon tableau de bord apprenant</h2>
          </div>
        </div>
        <FactCard
          label="Thèmes révisés"
          value={`${progress.reviewedThemes.length} / ${civicsThemes.length}`}
          icon="teacher.svg"
          tone=""
        />
        <FactCard
          label="Tests terminés"
          value={progress.attempts.length}
          icon="enroll-icon.svg"
          tone="common-pale-yellow"
        />
        <FactCard
          label="Score moyen"
          value={`${average} %`}
          icon="cup.svg"
          tone="common-pale-pacific"
        />
        <FactCard
          label="Questions répondues"
          value={totalAnswers}
          icon="students.svg"
          tone="common-pale-green"
        />
      </div>

      <div className="row">
        <DashboardPanel title="Mon parcours">
          <p>
            <strong>{selectedParcours?.label || 'Aucun parcours sélectionné'}</strong>
          </p>
          <p>{selectedParcours?.description || 'Choisissez votre démarche pour définir votre objectif de préparation.'}</p>
          <a className="tp-btn" href="/parcours">Voir les parcours</a>
        </DashboardPanel>

        <DashboardPanel title="Mes thèmes révisés">
          <ul className="list-unstyled">
            {civicsThemes.map((theme) => (
              <li className="d-flex justify-content-between gap-2 mb-10" key={theme.slug}>
                <a href={`/reviser#${theme.anchor}`}>{theme.label}</a>
                <span>{progress.reviewedThemes.includes(theme.slug) ? 'Révisé' : 'À réviser'}</span>
              </li>
            ))}
          </ul>
          <a className="tp-btn" href="/reviser">Continuer à réviser</a>
        </DashboardPanel>

        <DashboardPanel title="Mes derniers résultats">
          {recentAttempts.length === 0 ? (
            <p>Vous n’avez pas encore terminé de test.</p>
          ) : (
            <ul className="list-unstyled">
              {recentAttempts.map((attempt) => (
                <li className="d-flex justify-content-between gap-2 mb-10" key={attempt.id}>
                  <span>{getAttemptLabel(attempt)}</span>
                  <strong>{attempt.score} / {attempt.total}</strong>
                  <time dateTime={attempt.completedAt}>{formatAttemptDate(attempt.completedAt)}</time>
                </li>
              ))}
            </ul>
          )}
          <a className="tp-btn" href="/entrainement?test=true">Faire un test</a>
        </DashboardPanel>

        <DashboardPanel title="Mes erreurs à revoir" id="erreurs">
          {mistakes.length === 0 ? (
            <p>Aucune erreur enregistrée pour le moment.</p>
          ) : (
            <ul className="list-unstyled">
              {mistakes.map((question) => {
                const theme = getThemeBySlug(question.theme);
                return (
                  <li className="mb-20" key={question.id}>
                    <p><strong>{question.prompt}</strong></p>
                    <p>{theme?.label}</p>
                    <a className="tp-btn" href={`/reviser#${theme?.anchor || question.theme}`}>
                      Réviser ce thème
                    </a>
                    <button
                      type="button"
                      className="tp-btn tp-btn-border"
                      onClick={() => update((current) => ({
                        ...current,
                        mistakeQuestionIds: current.mistakeQuestionIds.filter((id) => id !== question.id),
                      }))}
                    >
                      Retirer des erreurs
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </DashboardPanel>
      </div>
      <p className="mt-20">Votre progression est enregistrée dans ce navigateur et n’est pas synchronisée entre plusieurs appareils.</p>
    </section>
  );
}
