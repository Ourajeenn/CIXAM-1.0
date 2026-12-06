import { useEffect, useMemo, useRef, useState } from 'react';
import parse from 'html-react-parser';
import CoffeePreloader from './CoffeePreloader.jsx';

function resolvePageAsset(source) {
  return new URL(source, `${window.location.origin}/`).href;
}

function appendScript(sourceScript) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');

    for (const attribute of sourceScript.attributes) {
      if (attribute.name !== 'src') {
        script.setAttribute(attribute.name, attribute.value);
      }
    }

    if (sourceScript.src) {
      script.async = false;
      script.src = resolvePageAsset(sourceScript.getAttribute('src'));
      script.onload = () => resolve(script);
      script.onerror = () => reject(new Error(`Impossible de charger le script ${script.src}`));
    } else {
      script.textContent = sourceScript.textContent;
    }

    document.body.appendChild(script);
    if (!sourceScript.src) resolve(script);
  });
}

export default function LegacyPage({ template }) {
  const rootRef = useRef(null);
  const [loadError, setLoadError] = useState('');
  const [pageReady, setPageReady] = useState(false);
  const page = useMemo(() => {
    const documentNode = new DOMParser().parseFromString(template, 'text/html');
    documentNode.querySelectorAll('.main-menu nav > ul > li').forEach((item) => {
      const link = [...item.children].find((child) => child.localName === 'a');
      const label = link?.textContent?.trim().toLowerCase();
      if (label === 'pages' || label === 'blog') item.remove();
    });
    const scripts = [...documentNode.querySelectorAll('script')];
    scripts.forEach((script) => script.remove());

    return {
      title: documentNode.title,
      language: documentNode.documentElement.lang || 'fr',
      htmlClass: documentNode.documentElement.className.replace(/\bno-js\b/g, 'js').trim(),
      bodyClass: documentNode.body.className,
      body: documentNode.body.innerHTML,
      stylesheets: [...documentNode.querySelectorAll('link[rel="stylesheet"]')]
        .map((link) => link.getAttribute('href'))
        .filter(Boolean),
      scripts,
    };
  }, [template]);
  const content = useMemo(
    () => parse(page.body, {
      replace(node) {
        if (node.type !== 'tag') return;
        if (node.name === 'div' && node.attribs?.id === 'loading') {
          return <CoffeePreloader />;
        }
        if (
          node.name === 'a'
          && typeof node.attribs?.href === 'string'
          && /^\s*javascript:/i.test(node.attribs.href)
        ) {
          node.attribs.href = '#';
          node.attribs['data-cixam-safe-javascript-link'] = 'true';
        }
      },
    }),
    [page.body],
  );

  useEffect(() => {
    let isActive = true;
    const root = rootRef.current;
    setPageReady(false);
    setLoadError('');
    const preventUnsafeLinkNavigation = (event) => {
      if (
        event.target instanceof Element
        && event.target.closest('[data-cixam-safe-javascript-link]')
      ) {
        event.preventDefault();
      }
    };
    root?.addEventListener('click', preventUnsafeLinkNavigation, true);

    document.title = page.title || 'Cixam - Plateforme d\'examen civique';
    document.documentElement.lang = page.language;
    document.documentElement.className = page.htmlClass;
    document.body.className = page.bodyClass;

    const stylesheetLoads = page.stylesheets.map((href) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = resolvePageAsset(href);
      link.dataset.cixamPageStyle = 'true';
      const loaded = new Promise((resolve, reject) => {
        link.addEventListener('load', resolve, { once: true });
        link.addEventListener(
          'error',
          () => reject(new Error(`Impossible de charger la feuille de style ${link.href}`)),
          { once: true },
        );
      });
      document.head.appendChild(link);
      return { link, loaded };
    });
    const appendedScripts = [];

    const loadPage = async () => {
      try {
        await Promise.all(stylesheetLoads.map(({ loaded }) => loaded));
        for (const script of page.scripts) {
          appendedScripts.push(await appendScript(script));
        }

        const preloader = document.getElementById('loading');
        if (preloader) preloader.style.display = 'none';
        if (isActive) setPageReady(true);
      } catch (error) {
        if (isActive) {
          const preloader = document.getElementById('loading');
          if (preloader) preloader.style.display = 'none';
          setLoadError(error instanceof Error ? error.message : String(error));
          setPageReady(true);
        }
      }
    };

    loadPage();

    return () => {
      isActive = false;
      root?.removeEventListener('click', preventUnsafeLinkNavigation, true);
      stylesheetLoads.forEach(({ link }) => link.remove());
      appendedScripts.forEach((script) => script?.remove());
      document.body.className = '';
    };
  }, [page]);

  return (
    <>
      {loadError && (
        <div className="cixam-load-error" role="alert">
          Une ressource de cette page n’a pas pu être chargée : {loadError}
        </div>
      )}
      <div id="cixam-page" className={pageReady ? '' : 'cixam-page-loading'} ref={rootRef}>
        {content}
      </div>
    </>
  );
}
