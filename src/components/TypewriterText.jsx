import { useEffect, useMemo, useRef, useState } from 'react';

export default function TypewriterText({ phrases }) {
  const textRef = useRef(null);
  const [visibleText, setVisibleText] = useState('');
  const phraseList = useMemo(
    () => (Array.isArray(phrases) ? phrases.filter((phrase) => typeof phrase === 'string' && phrase.length > 0) : []),
    [phrases],
  );
  const widestPhrase = phraseList.reduce((widest, current) => (
    current.length > widest.length ? current : widest
  ), '');

  useEffect(() => {
    if (phraseList.length === 0) {
      setVisibleText('');
      return undefined;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisibleText(phraseList[0]);
      return undefined;
    }

    setVisibleText('');
    let timer;
    let hasStarted = false;

    const typePhrase = (index, characterIndex) => {
      const phrase = phraseList[index];
      if (characterIndex < phrase.length) {
        const nextCharacterIndex = characterIndex + 1;
        setVisibleText(phrase.slice(0, nextCharacterIndex));
        timer = window.setTimeout(
          () => typePhrase(index, nextCharacterIndex),
          85,
        );
        return;
      }

      timer = window.setTimeout(() => erasePhrase(index, characterIndex), 1250);
    };

    const erasePhrase = (index, characterIndex) => {
      if (characterIndex > 1) {
        const nextCharacterIndex = characterIndex - 1;
        setVisibleText(phraseList[index].slice(0, nextCharacterIndex));
        timer = window.setTimeout(
          () => erasePhrase(index, nextCharacterIndex),
          42,
        );
        return;
      }

      const nextIndex = (index + 1) % phraseList.length;
      setVisibleText(phraseList[nextIndex].slice(0, 1));
      timer = window.setTimeout(() => typePhrase(nextIndex, 1), 85);
    };

    const startTyping = () => {
      if (hasStarted) return;
      hasStarted = true;
      timer = window.setTimeout(() => typePhrase(0, 0), 120);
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
  }, [phraseList]);

  return (
    <span className="cixam-typewriter notranslate" translate="no" ref={textRef}>
      <span className="cixam-typewriter-sr-only">{phraseList[0] || ''}</span>
      <span className="cixam-typewriter-width" aria-hidden="true">{widestPhrase}</span>
      <span className="cixam-typewriter-visible" aria-hidden="true">
        <span className="cixam-typewriter-blue">{visibleText}</span>
        <span className="cixam-typewriter-cursor" />
      </span>
    </span>
  );
}
