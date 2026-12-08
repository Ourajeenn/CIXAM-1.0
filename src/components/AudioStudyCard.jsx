import { useEffect, useRef, useState } from 'react';

const transcript = 'Bienvenue sur CIXAM !\nDécouvrez notre parcours\net préparez votre examen civique\nen toute sérénité...';
const estimatedDuration = 14;

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainder = String(seconds % 60).padStart(2, '0');
  return `${minutes}:${remainder}`;
}

function HeadphoneIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M5 17v-2a11 11 0 0 1 22 0v2" />
      <rect x="4" y="16" width="6" height="11" rx="3" />
      <rect x="22" y="16" width="6" height="11" rx="3" />
    </svg>
  );
}

function WaveformIcon() {
  return (
    <svg viewBox="0 0 36 24" aria-hidden="true">
      <path d="M2 9v6M8 5v14m6-18v22m8-16v10m6-14v18m6-12v6" />
    </svg>
  );
}

function DocumentIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 3h8l5 5v13H6zM14 3v6h5M9 13h7m-7 4h7" />
    </svg>
  );
}

export default function AudioStudyCard() {
  const utteranceRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState('');
  const progress = Math.min(100, Math.round((elapsed / estimatedDuration) * 100));

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = window.setInterval(() => {
      setElapsed((current) => Math.min(estimatedDuration, current + 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  useEffect(() => () => {
    if (utteranceRef.current && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const play = () => {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      setError('La lecture audio n’est pas disponible dans ce navigateur.');
      return;
    }

    const speech = window.speechSynthesis;
    if (speech.paused && utteranceRef.current) {
      speech.resume();
      setIsPlaying(true);
      setError('');
      return;
    }

    speech.cancel();
    const utterance = new SpeechSynthesisUtterance(transcript);
    utterance.lang = 'fr-FR';
    utterance.rate = 0.94;
    const frenchVoice = speech.getVoices().find((voice) => voice.lang.toLowerCase().startsWith('fr'));
    if (frenchVoice) utterance.voice = frenchVoice;
    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => {
      setIsPlaying(false);
      setElapsed(estimatedDuration);
    };
    utterance.onerror = () => {
      setIsPlaying(false);
      setError('La lecture audio a été interrompue. Réessayez.');
    };

    utteranceRef.current = utterance;
    setElapsed(0);
    setError('');
    speech.speak(utterance);
  };

  const togglePlayback = () => {
    if (isPlaying) {
      window.speechSynthesis.pause();
      setIsPlaying(false);
      return;
    }
    play();
  };

  return (
    <section className="cixam-audio-card" aria-label="Écouter la transcription CIXAM">
      <div className="cixam-audio-card__heading">
        <HeadphoneIcon />
        <h2>Écouter la transcription</h2>
        <span className="cixam-audio-card__wave" aria-hidden="true"><WaveformIcon /></span>
      </div>

      <div className="cixam-audio-card__player">
        <button
          className="cixam-audio-card__play"
          type="button"
          onClick={togglePlayback}
          aria-label={isPlaying ? 'Mettre la lecture en pause' : elapsed ? 'Relancer la lecture' : 'Lire la transcription'}
        >
          {isPlaying ? (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v14H8zm6 0h3v14h-3z" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 12 7-12 7z" /></svg>
          )}
        </button>
        <div
          className="cixam-audio-card__progress"
          role="progressbar"
          aria-label="Progression de la lecture"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={progress}
        >
          <span style={{ width: `${progress}%` }} />
          <i style={{ left: `${progress}%` }} />
        </div>
        <time className="cixam-audio-card__time">{formatTime(elapsed)} / {formatTime(estimatedDuration)}</time>
      </div>

      <div className="cixam-audio-card__transcript">
        <h3><DocumentIcon /> Transcription</h3>
        <p>{transcript}</p>
        <a href="/reviser">Lire la transcription <span aria-hidden="true">→</span></a>
      </div>
      {error && <p className="cixam-audio-card__error" role="status">{error}</p>}
    </section>
  );
}
