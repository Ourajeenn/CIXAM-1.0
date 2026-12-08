import { useEffect, useRef, useState } from 'react';

export default function TypewriterText({ phrases }) {
  const textRef = useRef(null);
  const [visibleText, setVisibleText] = useState('');
  const [phraseIndex, setPhraseIndex] = useState(0);
  const phrase = phrases[phraseIndex] || phrases[0] || '';
  const widestPhrase = phrases.reduce((widest, current) => (
    current.length > widest.length ? current : widest
  ), '');

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisibleText(phrases[0] || '');
      return undefined;
    }

    setVisibleText('');
    let characterIndex = 0;
    let timer;
    let hasStarted = false;
    const startTyping = () => {
      if (hasStarted) return;
      hasStarted = true;
      let deleting = false;
      const step = () => {
        if (!deleting) {
          characterIndex += 1;
          setVisibleText(phrase.slice(0, characterIndex));
          if (characterIndex >= phrase.length) {
            deleting = true;
            timer = window.setTimeout(step, 1250);
            return;
          }
          timer = window.setTimeout(step, 85);
          return;
        }

        characterIndex -= 1;
        setVisibleText(phrase.slice(0, characterIndex));
        if (characterIndex <= 0) {
          setPhraseIndex((current) => (current + 1) % phrases.length);
          return;
        }
        timer = window.setTimeout(step, 42);
      };
      timer = window.setTimeout(step, 120);
    };

    const pageRoot = textRef.current?.closest('#cixam-page');
    if (!pageRoot || !pageRoot.classList.contains('cixam-page-loading')) {
      startTyping();
      return () => window.clearTimeout(timer);
    }

    const observer = new MutationObserver(() => {
      if (pageRoot.classList.contains('cixam-page-loading')) return;
      observer.disconnect();
      startTyping();
    });
    observer.observe(pageRoot, { attributes: true, attributeFilter: ['class'] });

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [phrase, phrases]);

  return (
    <span className="cixam-typewriter" ref={textRef}>
      <span className="cixam-typewriter-sr-only">{phrases[0] || ''}</span>
      <span className="cixam-typewriter-width" aria-hidden="true">{widestPhrase}</span>
      <span className="cixam-typewriter-visible" aria-hidden="true">
        <span className="cixam-typewriter-blue">{visibleText}</span>
        <span className="cixam-typewriter-cursor" />
      </span>
    </span>
  );
}
