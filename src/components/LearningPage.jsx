import { useEffect, useMemo, useRef, useState } from 'react';
import SiteNavigation from './SiteNavigation.jsx';
import {
  civicsThemes,
  civicQuestions,
  getQuestionById,
  getThemeBySlug,
  parcoursOptions,
} from '../content/learningContent.js';
import { useLearnerProgress } from '../lib/learnerProgress.js';
import ProfileAvatar from './ProfileAvatar.jsx';
import { CartHeaderLink } from './CartControls.jsx';
import { observeScrollReveal } from '../lib/scrollReveal.js';
import SiteFooter from './SiteFooter.jsx';

const lexicon = [
  ['Constitution', 'Texte fondamental qui organise les pouvoirs et fixe les règles principales de la République.'],
  ['Laïcité', 'Principe qui garantit la liberté de conscience et la neutralité de l’État.'],
  ['Démocratie', 'Régime politique dans lequel le pouvoir est exercé par le peuple, directement ou par ses représentants.'],
  ['Citoyenneté', 'Ensemble des droits et des responsabilités liés à la participation à la vie de la société.'],
  ['Discrimination', 'Traitement défavorable fondé sur un critère interdit par la loi.'],
];

function SiteHeader({ scrolled }) {
  return (
    <header className={`cixam-learning-header${scrolled ? ' cixam-learning-header--scrolled' : ''}`}>
      <a className="cixam-learning-brand" href="/" aria-label="CIXAM, accueil">
        <img src="/assets/img/logo/cixam-logo.png" alt="CIXAM" />
      </a>
      <SiteNavigation />
      <div className="cixam-learning-header-actions">
        <a className="cixam-learning-search" href="/reviser" aria-label="Rechercher dans les révisions">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="8.6" cy="8.6" r="6.1" stroke="currentColor" strokeWidth="1.6" />
            <path d="m13.2 13.2 4.3 4.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </a>
        <CartHeaderLink />
      <details className="cixam-account-menu">
        <summary aria-label="Ouvrir les tableaux de bord">
          <ProfileAvatar fallback="/assets/img/event/user.jpg" alt="" />
        </summary>
        <ul>
          <li><a href="/candidat">Tableau de bord apprenant</a></li>
          <li><a href="/admin/instructor-dashboard.html">Tableau de bord administrateur</a></li>
          <li><a href="/candidat/student-profile.html">Mon profil</a></li>
          <li><a href="/candidat/student-setting-profile.html">Modifier mon profil</a></li>
          <li><a href="/login.html">Se déconnecter</a></li>
        </ul>
      </details>
      </div>
    </header>
  );
}

function PageShell({ children, progressError }) {
  const rootRef = useRef(null);
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => observeScrollReveal(rootRef.current), []);

  useEffect(() => {
    const updateScrollState = () => {
      setHeaderScrolled(window.scrollY > 24);
      setShowScrollTop(window.scrollY > 300);
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollState);
  }, []);

  return (
    <div className="cixam-learning-app" ref={rootRef}>
      <SiteHeader scrolled={headerScrolled} />
      {progressError && (
        <p className="cixam-progress-error" role="alert">
          La progression n’a pas pu être chargée ou enregistrée : {progressError}
        </p>
      )}
      <main className="cixam-learning-main">{children}</main>
      <SiteFooter />
      <button
        type="button"
        className={`cixam-learning-scroll-top${showScrollTop ? ' is-visible' : ''}`}
        aria-label="Retour en haut"
        aria-hidden={!showScrollTop}
        tabIndex={showScrollTop ? 0 : -1}
        onClick={() => {
          rootRef.current?.querySelector('.cixam-learning-brand')?.focus({ preventScroll: true });
          window.scrollTo({
            top: 0,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          });
        }}
      >
        <svg width="16" height="22" viewBox="0 0 16 22" fill="none" aria-hidden="true">
          <path d="M3 8L8 3L13 8M3 18L8 13L13 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}

function PageIntro({ eyebrow, title, description }) {
  return (
    <div className="cixam-learning-intro">
      <p className="cixam-learning-eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
  );
}

function ProgressNotice() {
  return (
    <p className="cixam-storage-notice">
      Votre progression est enregistrée dans ce navigateur. Elle n’est pas synchronisée entre plusieurs appareils.
    </p>
  );
}

function ParcoursPage() {
  const { progress, error, update } = useLearnerProgress();
  const mention = new URLSearchParams(window.location.search).get('mention') || '';
  const chosenOption = parcoursOptions.find((option) => option.slug === mention);

  useEffect(() => {
    if (!chosenOption || !progress || progress.selectedParcours === chosenOption.slug) return;
    update((current) => ({ ...current, selectedParcours: chosenOption.slug }));
  }, [chosenOption, progress, update]);

  const selectParcours = (slug) => {
    update((current) => ({ ...current, selectedParcours: slug }));
  };

  return (
    <PageShell progressError={error}>
      <section className="cixam-learning-hero">
        <PageIntro
          eyebrow="Préparation civique"
          title="Parcours"
          description="Retrouvez les thèmes de préparation adaptés à votre démarche. CIXAM est un service indépendant : vérifiez toujours les exigences auprès des sources officielles."
        />
      </section>
      <section className="cixam-learning-section" aria-label="Parcours de préparation">
        <div className="cixam-track-grid">
          {parcoursOptions.map((option) => (
            <article className="cixam-learning-card" key={option.slug}>
              <span className="cixam-card-kicker">Parcours de préparation</span>
              <h2>{option.label}</h2>
              <p>{option.description}</p>
              <button
                type="button"
                className="cixam-action-button"
                aria-pressed={progress?.selectedParcours === option.slug}
                onClick={() => selectParcours(option.slug)}
              >
                {progress?.selectedParcours === option.slug ? 'Parcours sélectionné' : 'Choisir ce parcours'}
              </button>
            </article>
          ))}
        </div>
        <ProgressNotice />
      </section>
    </PageShell>
  );
}

function RevisionPage() {
  const { progress, error, update } = useLearnerProgress();
  const searchTerm = new URLSearchParams(window.location.search).get('search')?.trim() || '';
  const visibleThemes = searchTerm
    ? civicsThemes.filter((theme) => `${theme.label} ${theme.summary}`.toLocaleLowerCase('fr').includes(searchTerm.toLocaleLowerCase('fr')))
    : civicsThemes;

  useEffect(() => {
    const target = window.location.hash.slice(1);
    if (!target) return;
    requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView());
  }, []);

  const toggleReviewed = (slug) => {
    update((current) => {
      const reviewedThemes = current.reviewedThemes.includes(slug)
        ? current.reviewedThemes.filter((theme) => theme !== slug)
        : [...current.reviewedThemes, slug];
      return { ...current, reviewedThemes };
    });
  };

  return (
    <PageShell progressError={error}>
      <section className="cixam-learning-hero" id="tous-les-themes">
        <PageIntro
          eyebrow="Réviser"
          title={searchTerm ? 'Résultats de recherche' : 'Tous les thèmes'}
          description={searchTerm
            ? `Thèmes correspondant à « ${searchTerm} ».`
            : 'Parcourez les notions essentielles et marquez les thèmes que vous avez révisés. Votre progression apparaîtra dans votre tableau de bord apprenant.'}
        />
      </section>
      <section className="cixam-learning-section">
        <div className="cixam-theme-grid">
          {visibleThemes.map((theme) => {
            const reviewed = progress?.reviewedThemes.includes(theme.slug) ?? false;
            return (
              <article className="cixam-learning-card cixam-theme-card" id={theme.anchor} key={theme.slug}>
                <span className="cixam-card-kicker">Thème de révision</span>
                <h2>{theme.label}</h2>
                <p>{theme.summary}</p>
                <div className="cixam-card-actions">
                  <a className="cixam-secondary-link" href={`/entrainement?theme=${theme.slug}`}>
                    Faire un QCM <span aria-hidden="true">→</span>
                  </a>
                  <button
                    type="button"
                    className="cixam-action-button cixam-action-button--secondary"
                    aria-pressed={reviewed}
                    onClick={() => toggleReviewed(theme.slug)}
                  >
                    {reviewed ? 'Marqué comme révisé' : 'Marquer comme révisé'}
                  </button>
                </div>
              </article>
            );
          })}
          {visibleThemes.length === 0 && (
            <p role="status">Aucun thème ne correspond à votre recherche. Essayez un autre mot-clé.</p>
          )}
        </div>
      </section>
      <section className="cixam-learning-section cixam-lexicon-section" id="lexique">
        <PageIntro
          eyebrow="Lexique"
          title="Quelques mots civiques"
          description="Des définitions courtes pour mieux comprendre les notions rencontrées pendant vos révisions."
        />
        <dl className="cixam-lexicon-list">
          {lexicon.map(([term, definition]) => (
            <div className="cixam-lexicon-item" key={term}>
              <dt>{term}</dt>
              <dd>{definition}</dd>
            </div>
          ))}
        </dl>
        <ProgressNotice />
      </section>
    </PageShell>
  );
}

function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function formatElapsedTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
  const seconds = (totalSeconds % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function TrainingMenuPage({ progressError }) {
  return (
    <PageShell progressError={progressError}>
      <section className="cixam-learning-hero">
        <PageIntro
          eyebrow="Préparation civique"
          title="S’entraîner"
          description="Choisissez un format d’entraînement ou révisez un thème précis. Vos résultats sont enregistrés dans votre tableau de bord apprenant."
        />
      </section>
      <section className="cixam-learning-section" aria-label="Options d’entraînement">
        <div className="cixam-training-grid">
          <article className="cixam-learning-card">
            <span className="cixam-card-kicker">Pour commencer</span>
            <h2>Test de niveau gratuit</h2>
            <p>Évaluez vos connaissances avec une première série de questions.</p>
            <a className="cixam-action-button" href="/entrainement?test=true">Commencer le test</a>
          </article>
          <article className="cixam-learning-card">
            <span className="cixam-card-kicker">En conditions d’examen</span>
            <h2>Examen blanc</h2>
            <p>Entraînez-vous avec une série de questions représentatives.</p>
            <a className="cixam-action-button" href="/entrainement?mode=exam">Lancer l’examen blanc</a>
          </article>
          <article className="cixam-learning-card">
            <span className="cixam-card-kicker">Entraînement varié</span>
            <h2>Questions aléatoires</h2>
            <p>Révisez plusieurs notions dans un ordre aléatoire.</p>
            <a className="cixam-action-button" href="/entrainement?random=true">Tirer des questions</a>
          </article>
          <article className="cixam-learning-card">
            <span className="cixam-card-kicker">Pour progresser</span>
            <h2>Mes erreurs à revoir</h2>
            <p>Retrouvez les questions manquées et recommencez votre révision.</p>
            <a className="cixam-secondary-link" href="/candidat#erreurs">Consulter mes erreurs <span aria-hidden="true">→</span></a>
          </article>
        </div>
        <div className="cixam-training-themes">
          <div className="cixam-learning-intro">
            <p className="cixam-learning-eyebrow">QCM par thème</p>
            <h2>Choisissez un thème</h2>
            <p>Concentrez votre entraînement sur les notions que vous souhaitez renforcer.</p>
          </div>
          <p className="cixam-theme-scroll-hint">
            Faites défiler horizontalement pour parcourir les cinq thèmes.
          </p>
          <div
            className="cixam-theme-grid"
            role="region"
            aria-label="Thèmes du QCM"
            tabIndex={0}
          >
            {civicsThemes.map((theme) => (
              <article className="cixam-learning-card cixam-training-theme" key={theme.slug}>
                <h2>{theme.label}</h2>
                <p>{theme.summary}</p>
                <a className="cixam-secondary-link" href={`/entrainement?theme=${theme.slug}`}>
                  Lancer le QCM <span aria-hidden="true">→</span>
                </a>
              </article>
            ))}
          </div>
        </div>
        <ProgressNotice />
      </section>
    </PageShell>
  );
}

function TrainingPage() {
  const { progress, error, update } = useLearnerProgress();
  const search = new URLSearchParams(window.location.search);
  const themeSlug = search.get('theme') || '';
  const requestedTheme = themeSlug ? getThemeBySlug(themeSlug) : null;
  const isRandom = search.get('random') === 'true';
  const isExam = search.get('mode') === 'exam';
  const isTest = search.get('test') === 'true';
  const mode = isExam ? 'examen-blanc' : isRandom ? 'aleatoire' : themeSlug ? 'theme' : 'test';
  const questions = useMemo(() => {
    if (themeSlug && requestedTheme) {
      return civicQuestions.filter((question) => question.theme === themeSlug);
    }
    return isRandom ? shuffle(civicQuestions) : civicQuestions;
  }, [isRandom, requestedTheme, themeSlug]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const currentQuestion = questions[currentIndex];
  const currentTheme = currentQuestion ? getThemeBySlug(currentQuestion.theme) : null;
  const title = isExam
    ? 'Examen blanc'
    : isRandom
      ? 'Questions aléatoires'
      : requestedTheme
        ? `QCM : ${requestedTheme.label}`
        : isTest
          ? 'Test de niveau gratuit'
          : 'S’entraîner';

  useEffect(() => {
    if (result || (!isTest && !isExam && !isRandom && !themeSlug) || (themeSlug && !requestedTheme)) return undefined;
    const timerId = window.setInterval(() => {
      setElapsedSeconds((seconds) => seconds + 1);
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [isExam, isRandom, isTest, requestedTheme, result, themeSlug]);

  if (!isTest && !isExam && !isRandom && !themeSlug) {
    return <TrainingMenuPage progressError={error} />;
  }

  const finishTraining = () => {
    const mistakes = questions
      .filter((question) => selectedAnswers[question.id] !== question.answer)
      .map((question) => question.id);
    const score = questions.length - mistakes.length;
    const attempt = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      mode,
      theme: requestedTheme?.slug || '',
      score,
      total: questions.length,
      completedAt: new Date().toISOString(),
      mistakeQuestionIds: mistakes,
    };

    const saved = update((current) => ({
      ...current,
      attempts: [...current.attempts, attempt].slice(-50),
      mistakeQuestionIds: [...new Set([...current.mistakeQuestionIds, ...mistakes])],
    }));
    setResult({ score, total: questions.length, mistakes, saved });
  };

  if (themeSlug && !requestedTheme) {
    return (
      <PageShell progressError={error}>
        <section className="cixam-learning-section">
          <PageIntro eyebrow="S’entraîner" title="Thème introuvable" description="Le thème demandé n’existe pas." />
          <a className="cixam-action-button" href="/entrainement?test=true">Lancer le test gratuit</a>
        </section>
      </PageShell>
    );
  }

  if (result) {
    return (
      <PageShell progressError={error}>
        <section className="cixam-learning-section cixam-quiz-result">
          <PageIntro
            eyebrow={result.saved ? 'Résultat enregistré' : 'Résultat non enregistré'}
            title={`${result.score} / ${result.total}`}
            description={result.saved
              ? 'Votre résultat et les questions à revoir ont été ajoutés à votre tableau de bord apprenant.'
              : 'Le résultat est affiché, mais il n’a pas pu être enregistré dans ce navigateur.'}
          />
          <p className="cixam-quiz-timer">
            Temps écoulé : {formatElapsedTime(elapsedSeconds)}
          </p>
          <div className="cixam-card-actions">
            <a className="cixam-action-button" href="/candidat">Voir mon tableau de bord</a>
            <a className="cixam-secondary-link" href="/entrainement?test=true">Recommencer un test</a>
          </div>
          {isExam && (
            <p className="cixam-disclaimer">
              Cette série de démonstration comporte {result.total} questions. Elle ne remplace pas l’examen officiel.
            </p>
          )}
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell progressError={error}>
      <section className="cixam-learning-hero">
        <PageIntro
          eyebrow="S’entraîner"
          title={title}
          description={requestedTheme?.summary || 'Répondez aux questions et retrouvez vos résultats et erreurs dans le tableau de bord apprenant.'}
        />
      </section>
      <section className="cixam-learning-section">
        {isExam && (
          <p className="cixam-disclaimer">
            Version de démonstration : cette série contient {questions.length} questions, et non les 40 questions de l’examen officiel.
          </p>
        )}
        <div className="cixam-quiz-panel">
          <div className="cixam-quiz-progress">
            <span>Question {currentIndex + 1} sur {questions.length}</span>
            <span>{currentTheme?.label}</span>
            <time className="cixam-quiz-timer" dateTime={`PT${elapsedSeconds}S`}>
              Temps écoulé : {formatElapsedTime(elapsedSeconds)}
            </time>
          </div>
          <h2>{currentQuestion.prompt}</h2>
          <fieldset>
            <legend className="cixam-visually-hidden">Choisissez une réponse</legend>
            {currentQuestion.choices.map((choice, index) => (
              <label className="cixam-answer-option" key={choice}>
                <input
                  type="radio"
                  name={currentQuestion.id}
                  checked={selectedAnswers[currentQuestion.id] === index}
                  onChange={() => setSelectedAnswers((answers) => ({ ...answers, [currentQuestion.id]: index }))}
                />
                <span>{choice}</span>
              </label>
            ))}
          </fieldset>
          <div className="cixam-quiz-controls">
            <button
              type="button"
              className="cixam-secondary-button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((index) => index - 1)}
            >
              Question précédente
            </button>
            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                className="cixam-action-button"
                disabled={selectedAnswers[currentQuestion.id] === undefined}
                onClick={() => setCurrentIndex((index) => index + 1)}
              >
                Question suivante
              </button>
            ) : (
              <button
                type="button"
                className="cixam-action-button"
                disabled={selectedAnswers[currentQuestion.id] === undefined}
                onClick={finishTraining}
              >
                Terminer et enregistrer
              </button>
            )}
          </div>
        </div>
        <ProgressNotice />
      </section>
    </PageShell>
  );
}

function CandidateDashboard() {
  const { progress, error, update } = useLearnerProgress();

  useEffect(() => {
    if (window.location.hash !== '#erreurs') return;
    requestAnimationFrame(() => document.getElementById('erreurs')?.scrollIntoView());
  }, []);

  if (!progress) {
    return (
      <PageShell progressError={error}>
        {!error && <p className="cixam-learning-loading">Chargement de votre progression…</p>}
      </PageShell>
    );
  }

  const totalAnswers = progress.attempts.reduce((sum, attempt) => sum + attempt.total, 0);
  const average = progress.attempts.length
    ? Math.round((progress.attempts.reduce((sum, attempt) => sum + (attempt.score / attempt.total), 0) / progress.attempts.length) * 100)
    : 0;
  const selectedParcours = parcoursOptions.find((option) => option.slug === progress.selectedParcours);

  return (
    <PageShell progressError={error}>
      <section className="cixam-learning-hero">
        <PageIntro
          eyebrow="Espace apprenant"
          title="Mon tableau de bord"
          description="Retrouvez ici les parcours choisis, les thèmes révisés, vos résultats et les questions à revoir."
        />
        <ProgressNotice />
      </section>
      <section className="cixam-learning-section">
        <div className="cixam-dashboard-stats">
          <article className="cixam-stat-card">
            <strong>{progress.reviewedThemes.length} / {civicsThemes.length}</strong>
            <span>Thèmes révisés</span>
          </article>
          <article className="cixam-stat-card">
            <strong>{progress.attempts.length}</strong>
            <span>Tests terminés</span>
          </article>
          <article className="cixam-stat-card">
            <strong>{average} %</strong>
            <span>Score moyen</span>
          </article>
          <article className="cixam-stat-card">
            <strong>{totalAnswers}</strong>
            <span>Questions répondues</span>
          </article>
        </div>

        <div className="cixam-dashboard-grid">
          <section className="cixam-learning-card">
            <span className="cixam-card-kicker">Mon parcours</span>
            <h2>{selectedParcours?.label || 'Aucun parcours sélectionné'}</h2>
            <p>{selectedParcours?.description || 'Choisissez votre démarche pour retrouver votre objectif ici.'}</p>
            <a className="cixam-secondary-link" href="/parcours">Voir les parcours <span aria-hidden="true">→</span></a>
          </section>
          <section className="cixam-learning-card">
            <span className="cixam-card-kicker">Révisions</span>
            <h2>Mes thèmes</h2>
            <ul className="cixam-status-list">
              {civicsThemes.map((theme) => {
                const reviewed = progress.reviewedThemes.includes(theme.slug);
                return (
                  <li key={theme.slug}>
                    <span>{theme.label}</span>
                    <span className={reviewed ? 'cixam-status cixam-status--done' : 'cixam-status'}>
                      {reviewed ? 'Révisé' : 'À réviser'}
                    </span>
                  </li>
                );
              })}
            </ul>
            <a className="cixam-secondary-link" href="/reviser">Continuer à réviser <span aria-hidden="true">→</span></a>
          </section>
        </div>

        <section className="cixam-learning-card cixam-dashboard-history">
          <span className="cixam-card-kicker">Activité récente</span>
          <h2>Mes derniers résultats</h2>
          {progress.attempts.length === 0 ? (
            <p>Vous n’avez pas encore terminé de test. Faites un premier test pour suivre votre progression.</p>
          ) : (
            <ol className="cixam-attempt-list">
              {[...progress.attempts].reverse().slice(0, 5).map((attempt) => (
                <li key={attempt.id}>
                  <span>{attempt.theme ? getThemeBySlug(attempt.theme)?.label : attempt.mode.replaceAll('-', ' ')}</span>
                  <strong>{attempt.score} / {attempt.total}</strong>
                  <time dateTime={attempt.completedAt}>
                    {new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(new Date(attempt.completedAt))}
                  </time>
                </li>
              ))}
            </ol>
          )}
          <a className="cixam-secondary-link" href="/entrainement?test=true">Faire un test <span aria-hidden="true">→</span></a>
        </section>

        <section className="cixam-learning-card cixam-mistakes-card" id="erreurs">
          <span className="cixam-card-kicker">À retravailler</span>
          <h2>Mes erreurs à revoir</h2>
          {progress.mistakeQuestionIds.length === 0 ? (
            <p>Aucune erreur enregistrée pour le moment. Vos réponses incorrectes apparaîtront ici après un QCM.</p>
          ) : (
            <ul className="cixam-mistake-list">
              {progress.mistakeQuestionIds.map((questionId) => {
                const question = getQuestionById(questionId);
                if (!question) return null;
                const theme = getThemeBySlug(question.theme);
                return (
                  <li key={question.id}>
                    <div>
                      <strong>{question.prompt}</strong>
                      <span>{theme?.label}</span>
                    </div>
                    <div className="cixam-card-actions">
                      <a className="cixam-secondary-link" href={`/entrainement?theme=${question.theme}`}>Réviser ce thème</a>
                      <button
                        type="button"
                        className="cixam-text-button"
                        onClick={() => update((current) => ({
                          ...current,
                          mistakeQuestionIds: current.mistakeQuestionIds.filter((id) => id !== question.id),
                        }))}
                      >
                        Retirer des erreurs
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </section>
    </PageShell>
  );
}

function AdminDashboard() {
  return (
    <PageShell>
      <section className="cixam-learning-hero">
        <PageIntro
          eyebrow="Espace administration"
          title="Tableau de bord administrateur"
          description="Accédez aux outils de gestion du contenu et aux espaces de démonstration disponibles dans le projet."
        />
      </section>
      <section className="cixam-learning-section">
        <p className="cixam-disclaimer" role="status">
          Cet espace est une interface de démonstration : aucun compte ni contrôle d’accès administrateur n’est configuré.
          Ne saisissez pas de données personnelles ou confidentielles.
        </p>
        <div className="cixam-admin-grid">
          <a className="cixam-learning-card" href="/admin/instructor-dashboard.html">
            <span className="cixam-card-kicker">Gestion</span>
            <h2>Vue d’ensemble</h2>
            <p>Ouvrir le tableau de bord administratif existant.</p>
          </a>
          <a className="cixam-learning-card" href="/instructor-my-course.html">
            <span className="cixam-card-kicker">Contenus</span>
            <h2>Gestion des contenus</h2>
            <p>Consulter l’espace de gestion des cours et des contenus.</p>
          </a>
          <a className="cixam-learning-card" href="/instructor-analytics-overview.html">
            <span className="cixam-card-kicker">Suivi</span>
            <h2>Statistiques</h2>
            <p>Ouvrir les indicateurs de l’interface de démonstration.</p>
          </a>
        </div>
      </section>
    </PageShell>
  );
}

export default function LearningPage({ route }) {
  useEffect(() => {
    const titles = {
      parcours: 'Parcours de préparation civique | CIXAM',
      reviser: 'Réviser l’examen civique | CIXAM',
      entrainement: 'S’entraîner à l’examen civique | CIXAM',
      admin: 'Espace administrateur | CIXAM',
    };
    document.documentElement.lang = 'fr';
    document.title = titles[route] || 'CIXAM — Préparation civique';
  }, [route]);

  if (route === 'parcours') return <ParcoursPage />;
  if (route === 'reviser') return <RevisionPage />;
  if (route === 'entrainement') return <TrainingPage />;
  if (route === 'candidat') return <CandidateDashboard />;
  if (route === 'admin') return <AdminDashboard />;

  return (
    <main className="cixam-not-found" role="alert">
      <h1>Page introuvable</h1>
      <a href="/">Retour à l’accueil</a>
    </main>
  );
}
