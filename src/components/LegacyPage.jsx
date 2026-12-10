import { useEffect, useMemo, useRef, useState } from 'react';
import parse from 'html-react-parser';
import CoffeePreloader from './CoffeePreloader.jsx';
import LearnerDashboardPanel from './LearnerDashboardPanel.jsx';
import SiteNavigation from './SiteNavigation.jsx';
import CartPage from './CartPage.jsx';
import AudioStudyCard from './AudioStudyCard.jsx';
import ProfilePage from './ProfilePage.jsx';
import ProfileAvatar, { ProfileName } from './ProfileAvatar.jsx';
import { CartCount } from './CartControls.jsx';
import SiteFooter from './SiteFooter.jsx';
import TypewriterText from './TypewriterText.jsx';
import { useCart } from '../lib/cart.js';
import { translateLegacyPage } from '../lib/legacyFrench.js';
import { observeScrollReveal } from '../lib/scrollReveal.js';

function resolvePageAsset(source) {
  return new URL(source, `${window.location.origin}/`).href;
}

function appendScript(sourceScript) {
  return new Promise((resolve, reject) => {
    const source = sourceScript.getAttribute('src');
    if (!source) {
      if (sourceScript.textContent.trim()) {
        reject(new Error('Les scripts intégrés aux modèles historiques sont désactivés.'));
      } else {
        resolve(null);
      }
      return;
    }

    const scriptUrl = new URL(source, `${window.location.origin}/`);
    if (scriptUrl.origin !== window.location.origin || !scriptUrl.pathname.startsWith('/assets/')) {
      reject(new Error('Un script externe ou hors du dossier des ressources a été bloqué.'));
      return;
    }

    const script = document.createElement('script');
    script.async = false;
    script.src = scriptUrl.href;
    script.onload = () => resolve(script);
    script.onerror = () => reject(new Error(`Impossible de charger le script ${script.src}`));

    document.body.appendChild(script);
  });
}

export default function LegacyPage({ template, learnerDashboard = false, pageName = '' }) {
  const { addItem } = useCart();
  const rootRef = useRef(null);
  const [loadError, setLoadError] = useState('');
  const [pageReady, setPageReady] = useState(false);
  const page = useMemo(() => {
    const documentNode = new DOMParser().parseFromString(template, 'text/html');
    documentNode.querySelectorAll('*').forEach((element) => {
      [...element.attributes].forEach((attribute) => {
        if (/^on/i.test(attribute.name)) element.removeAttribute(attribute.name);
      });
      if (element.matches('a[href]')) {
        const href = element.getAttribute('href').trim();
        if (/^\s*(?:javascript|vbscript|data):/i.test(href)) {
          element.setAttribute('href', '#');
        }
      }
    });
    documentNode.querySelectorAll('[src], [poster], [data-background]').forEach((element) => {
      ['src', 'poster', 'data-background'].forEach((attribute) => {
        const source = element.getAttribute(attribute);
        if (!source) return;
        if (/^\.?\/?assets\//i.test(source)) {
          const assetPath = source.replace(/^\.?\/?assets\//i, '/assets/');
          element.setAttribute(
            attribute,
            attribute === 'src' && /\/logo\/cixam-logo\.png$/i.test(assetPath)
              ? assetPath.replace(/cixam-logo\.png$/i, 'cixam-logo-yellow-bulb.png')
              : assetPath,
          );
        }
      });
    });
    documentNode.querySelectorAll('.main-menu nav > ul > li').forEach((item) => {
      const link = [...item.children].find((child) => child.localName === 'a');
      const label = link?.textContent?.trim().toLowerCase();
      if (label === 'pages' || label === 'blog') item.remove();
    });

    const accountMenu = documentNode.querySelector('.tp-header-user-list ul');
    if (accountMenu) {
      accountMenu.innerHTML = `
        <li><a href="/candidat">Tableau de bord apprenant</a></li>
        <li><a href="/admin/instructor-dashboard.html">Tableau de bord administrateur</a></li>
        <li><a href="/candidat/student-profile.html">Mon profil</a></li>
        <li><a href="/candidat/student-setting-profile.html">Modifier mon profil</a></li>
        <li><a href="/login.html">Se déconnecter</a></li>
      `;
    }

    const loginLink = documentNode.querySelector('.tp-header-inner-btn a');
    if (loginLink) {
      loginLink.href = '/login.html';
      loginLink.textContent = 'Connexion';
    }

    const profileButton = documentNode.querySelector('.tp-header-user-hover > button');
    profileButton?.setAttribute('aria-label', 'Ouvrir les tableaux de bord');

    const accountName = documentNode.querySelector('.tp-header-user-profile-content h4');
    if (accountName) {
      accountName.textContent = 'CIXAM';
      accountName.setAttribute('data-cixam-profile-name', 'CIXAM');
    }
    const accountDescription = documentNode.querySelector('.tp-header-user-profile-content span');
    if (accountDescription) accountDescription.textContent = 'Espace personnel';

    if (pageName.startsWith('student-')) {
      const studentMenuDestinations = new Map([
        ['student-dashboard.html', '/candidat'],
        ['instructor-dashboard.html', '/admin/instructor-dashboard.html'],
        ['student-profile.html', '/candidat/student-profile.html'],
        ['student-setting-profile.html', '/candidat/student-setting-profile.html'],
        ['student-enroll-course.html', '/parcours'],
        ['instructor-my-course.html', '/parcours'],
        ['student-my-quiz.html', '/candidat#erreurs'],
        ['instructor-my-quiz.html', '/candidat#erreurs'],
      ]);
      documentNode.querySelectorAll('.tp-user-menu a').forEach((link) => {
        const destination = studentMenuDestinations.get(link.getAttribute('href'));
        if (destination) link.href = destination;
      });
      const pathwayLink = documentNode.querySelector('.tp-user-banner-btn a');
      if (pathwayLink) {
        pathwayLink.href = '/parcours';
        pathwayLink.textContent = 'Découvrir les parcours';
      }
      documentNode.querySelector('.tp-instructor-title')?.setAttribute(
        'data-cixam-profile-name',
        pageName === 'student-profile.html' ? 'Mon profil' : 'Espace apprenant',
      );
      if (!learnerDashboard) {
        const preparationLink = documentNode.querySelector('.tp-instructor-course-btn a');
        if (preparationLink) {
          preparationLink.href = '/entrainement';
          preparationLink.textContent = 'Commencer ma préparation';
        }
      }
    }

    if (pageName === 'index.html') {
      const heroTitle = documentNode.querySelector('.cixam-hero-title');
      if (heroTitle) {
        const titleColumn = heroTitle.parentElement?.parentElement;
        titleColumn?.classList.remove('col-xxl-5', 'col-xl-6');
        titleColumn?.classList.add('col-xxl-6', 'col-xl-7');

        const titlePrefix = documentNode.createElement('span');
        titlePrefix.className = 'cixam-hero-title-prefix';
        titlePrefix.textContent = 'Préparez votre ';

        const typewriter = documentNode.createElement('span');
        typewriter.className = 'cixam-typewriter-text';
        typewriter.dataset.phrases = [
          'examen civique',
          'demande de naturalisation',
          'demande de titre de séjour',
          'demande de carte de résident',
        ].join('||');

        const titleSuffix = documentNode.createElement('span');
        titleSuffix.className = 'cixam-hero-title-suffix';
        titleSuffix.textContent = ' en toute sécurité & simplicité';

        heroTitle.replaceChildren(titlePrefix, typewriter);
        heroTitle.after(titleSuffix);
      }

      documentNode.querySelectorAll('.testimonial-area, .team-area, .brand-area')
        .forEach((section) => section.remove());

      const themes = [
        ['Principes et valeurs de la République', 'Valeurs, laïcité et symboles', '/entrainement?theme=principes'],
        ['Système institutionnel et politique', 'Institutions et démocratie', '/entrainement?theme=institutions'],
        ['Droits et devoirs', 'Libertés et responsabilités', '/entrainement?theme=droits-devoirs'],
        ['Histoire, géographie et culture', 'Repères essentiels en France', '/entrainement?theme=histoire-geographie'],
        ['Vivre dans la société française', 'Vie quotidienne et services publics', '/entrainement?theme=vie-societe'],
      ];
      const categoryLinks = [...documentNode.querySelectorAll('.category-area .tp-category-item')];
      categoryLinks[0]?.closest('.row')?.classList.add('cixam-home-theme-grid');
      categoryLinks.slice(themes.length).forEach((link) => link.closest('.col-lg-3')?.remove());
      categoryLinks.slice(0, themes.length).forEach((link, index) => {
        const [title, description, href] = themes[index];
        link.href = href;
        const titleElement = link.querySelector('.tp-category-title');
        if (titleElement) titleElement.textContent = title;
        const descriptionElement = link.querySelector('.tp-category-content > span');
        if (descriptionElement) descriptionElement.textContent = description;
      });

      const addTranscriptionLabel = (course) => {
        course.classList.add('cixam-transcription-course');
        const imageLink = course.querySelector('.tp-course-thumb a');
        if (!imageLink) return;
        imageLink.setAttribute('aria-label', 'Écoutez la transcription');
        const imageLabel = documentNode.createElement('span');
        imageLabel.className = 'cixam-transcription-image-label';
        imageLabel.setAttribute('aria-hidden', 'true');
        imageLabel.textContent = 'Écoutez la transcription';
        imageLink.append(imageLabel);
      };

      const heroAudioCard = documentNode.querySelector('.tp-hero-2-course');
      if (heroAudioCard) {
        heroAudioCard.classList.remove('wow', 'fadeInUp');
        heroAudioCard.removeAttribute('data-wow-delay');
        heroAudioCard.classList.add('cixam-home-audio-mount');
        heroAudioCard.innerHTML = '';
        const heroAudioColumn = heroAudioCard.parentElement;
        heroAudioColumn?.classList.remove('offset-xxl-4', 'col-xxl-3', 'offset-xl-2', 'col-xl-4', 'offset-xxl-3', 'offset-xl-1');
        heroAudioColumn?.classList.add('offset-xxl-3', 'col-xxl-3', 'offset-xl-2', 'col-xl-3');
      }

      [...documentNode.querySelectorAll('.tp-course-item')]
        .filter((course) => /ecoutez la transcription/i.test(
          course.querySelector('.tp-course-title a')?.textContent || '',
        ))
        .forEach((course) => {
          addTranscriptionLabel(course);
          const imageLink = course.querySelector('.tp-course-thumb a');
          if (imageLink) imageLink.href = '/reviser';

          const titleLink = course.querySelector('.tp-course-title a');
          if (titleLink) {
            titleLink.href = '/reviser';
            titleLink.textContent = 'Écoutez la transcription';
          }

          course.querySelector('.tp-course-rating')?.remove();
          course.querySelector('.discount')?.remove();
          const courseButton = course.querySelector('.tp-course-btn a');
          if (courseButton) {
            courseButton.href = '/reviser';
            courseButton.textContent = 'Réviser les thèmes';
          }
        });

      const trainingButton = documentNode.querySelector('.tp-live-join .tp-btn-border');
      if (trainingButton) trainingButton.href = '/entrainement?test=true';
    }

    const offcanvasGreeting = documentNode.querySelector('.offcanvas-content .offcanvas-title');
    if (offcanvasGreeting) offcanvasGreeting.textContent = 'Bonjour !';
    const offcanvasDescription = documentNode.querySelector('.offcanvas-content p');
    if (offcanvasDescription) offcanvasDescription.textContent = 'Préparez votre examen civique avec CIXAM.';
    const offcanvasContact = documentNode.querySelector('.offcanvas-contact ul');
    if (offcanvasContact) {
      offcanvasContact.innerHTML = '<li><a href="mailto:cixam@outlook.fr">cixam@outlook.fr</a></li>';
    }
    const offcanvasContactTitle = documentNode.querySelector('.offcanvas-contact .offcanvas-title');
    if (offcanvasContactTitle) offcanvasContactTitle.textContent = 'Nous contacter';

    documentNode.querySelectorAll(
      '.tp-header-user-profile-thumb img, .tp-header-user-hover > button img, .tp-instructor-avatar img',
    ).forEach((image) => {
      image.setAttribute('data-cixam-profile-avatar', 'true');
    });

    documentNode.querySelectorAll('.cartmini-open-btn').forEach((button) => {
      const link = documentNode.createElement('a');
      link.className = button.className;
      link.href = '/cart.html';
      link.setAttribute('aria-label', 'Afficher le panier');
      link.innerHTML = button.innerHTML;
      link.querySelector('i')?.setAttribute('data-cixam-cart-count', 'true');
      button.replaceWith(link);
    });
    documentNode.querySelectorAll('.cartmini__area').forEach((drawer) => drawer.remove());

    if (learnerDashboard) {
      const dashboardTitle = documentNode.querySelector('.tp-dashboard-title');
      if (dashboardTitle) dashboardTitle.textContent = 'Mon tableau de bord apprenant';

      const bannerTitle = documentNode.querySelector('.tp-instructor-title');
      if (bannerTitle) bannerTitle.textContent = 'Espace apprenant';

      const bannerRating = documentNode.querySelector('.tp-instructor-rate');
      if (bannerRating) bannerRating.innerHTML = '<span>Votre progression personnelle</span>';

      const bannerAction = documentNode.querySelector('.tp-instructor-course-btn a');
      if (bannerAction) {
        bannerAction.href = '/reviser';
        const label = [...bannerAction.childNodes].find((child) => child.nodeType === 3);
        if (label) label.textContent = ' Commencer à réviser';
      }

      const sidebar = documentNode.querySelector('.tp-user-menu');
      if (sidebar) {
        const menuTitle = sidebar.querySelector('.tp-user-menu-title');
        if (menuTitle) menuTitle.textContent = 'Mon espace';
        const accountTitle = sidebar.querySelector('.tp-user-menu-title.space-gap');
        if (accountTitle) accountTitle.textContent = 'Compte';

        const labels = new Map([
          ['/candidat', 'Tableau de bord'],
          ['/login.html', 'Se déconnecter'],
          ['student-profile.html', 'Mon profil'],
          ['student-enroll-course.html', 'Mes parcours'],
          ['student-wishlist.html', 'Favoris'],
          ['student-reviews.html', 'Avis'],
          ['student-my-quiz.html', 'Mes résultats'],
          ['student-order.html', 'Paiements'],
          ['student-q&a.html', 'Questions et réponses'],
          ['student-setting-profile.html', 'Paramètres'],
        ]);
        sidebar.querySelectorAll('a').forEach((link) => {
          if (link.getAttribute('href') === 'index.html') link.href = '/login.html';
          if (link.getAttribute('href') === '/candidat') {
            link.classList.add('active');
          }

          const label = labels.get(link.getAttribute('href'));
          if (!label) return;
          const textNode = [...link.childNodes].find(
            (child) => child.nodeType === 3 && child.textContent.trim(),
          );
          if (textNode) textNode.textContent = ` ${label}`;
        });

        const promoLink = documentNode.querySelector('.tp-user-banner-btn a');
        if (promoLink) {
          promoLink.href = '/reviser';
          promoLink.textContent = 'Réviser';
        }

        const promoTitle = documentNode.querySelector('.tp-user-banner-title');
        if (promoTitle) promoTitle.textContent = 'Préparation civique';
      }
    }

    translateLegacyPage(documentNode);

    const scripts = [...documentNode.querySelectorAll('script')];
    scripts.forEach((script) => script.remove());

    return {
      title: documentNode.title,
      language: 'fr',
      htmlClass: documentNode.documentElement.className.replace(/\bno-js\b/g, 'js').trim(),
      bodyClass: documentNode.body.className,
      body: documentNode.body.innerHTML,
      stylesheets: [...documentNode.querySelectorAll('link[rel="stylesheet"]')]
        .map((link) => link.getAttribute('href'))
        .filter(Boolean),
      scripts,
    };
  }, [template, learnerDashboard, pageName]);
  const content = useMemo(
    () => parse(page.body, {
      replace(node) {
        if (node.type !== 'tag') return;
        if (
          node.name === 'div'
          && node.attribs?.class?.split(/\s+/).includes('cixam-home-audio-mount')
        ) {
          return <AudioStudyCard />;
        }
        if (node.name === 'span' && node.attribs?.class === 'cixam-typewriter-text') {
          const phrases = node.attribs['data-phrases']?.split('||').filter(Boolean) || [];
          return <TypewriterText phrases={phrases} />;
        }
        if (node.name === 'footer') return <SiteFooter />;
        if (
          learnerDashboard
          && node.name === 'section'
          && node.attribs?.class?.split(/\s+/).includes('tp-fact-wrapper')
        ) {
          return <LearnerDashboardPanel />;
        }
        if (
          pageName === 'cart.html'
          && node.name === 'section'
          && node.attribs?.class?.split(/\s+/).includes('tp-cart-area')
        ) {
          return <CartPage />;
        }
        if (
          pageName === 'student-profile.html'
          && node.name === 'div'
          && node.attribs?.class?.split(/\s+/).includes('tp-profile-wrapper')
        ) {
          return <ProfilePage />;
        }
        if (
          pageName === 'student-setting-profile.html'
          && node.name === 'div'
          && node.attribs?.class?.split(/\s+/).includes('tpd-setting-box')
          && node.attribs?.class?.split(/\s+/).includes('profile')
        ) {
          return <ProfilePage />;
        }
        if (
          node.name === 'nav'
          && node.attribs?.class?.split(/\s+/).includes('tp-main-menu-content')
        ) {
          return <SiteNavigation />;
        }
        if (node.name === 'div' && node.attribs?.id === 'loading') {
          return <CoffeePreloader />;
        }
        if (node.name === 'i' && node.attribs?.['data-cixam-cart-count'] === 'true') {
          return <CartCount />;
        }
        if (node.name === 'img' && node.attribs?.['data-cixam-profile-avatar'] === 'true') {
          return (
            <ProfileAvatar
              fallback={resolvePageAsset(node.attribs.src)}
              alt={node.attribs.alt || ''}
              className={node.attribs.class || ''}
            />
          );
        }
        if (node.name === 'h4' && node.attribs?.['data-cixam-profile-name']) {
          return <ProfileName fallback={node.attribs['data-cixam-profile-name']} />;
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
    [page.body, learnerDashboard, pageName],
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
    const showCartFeedback = (message) => {
      if (!root) return;
      let feedback = root.querySelector('.cixam-cart-feedback');
      if (!feedback) {
        feedback = document.createElement('div');
        feedback.className = 'cixam-cart-feedback';
        feedback.setAttribute('role', 'status');
        feedback.setAttribute('aria-live', 'polite');
        root.appendChild(feedback);
      }
      feedback.textContent = message;
      window.setTimeout(() => feedback?.remove(), 3500);
    };
    const addProductToCart = (event) => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest(
        '.tp-shop-product-thumb-btn button, .tp-product-details-add-to-cart-btn, .tp-product-details-buy-now-btn',
      );
      if (!button || !root?.contains(button)) return;

      event.preventDefault();
      const product = button.closest('.tp-shop-product-item');
      const name = product?.querySelector('.tp-shop-product-title')?.textContent.trim()
        || root.querySelector('.tp-product-details-title')?.textContent.trim();
      const priceText = product?.querySelector('.tp-shop-product-price')?.textContent
        || root.querySelector('.tp-product-details-price.new-price')?.textContent
        || '';
      const priceMatch = priceText.match(/([$€£])\s*([\d]+(?:[.,]\d{1,2})?)/);
      const imageSource = product?.querySelector('.tp-shop-product-thumb img')?.getAttribute('src')
        || root.querySelector('.tp-product-details-thumb img')?.getAttribute('src');

      if (!name || !priceMatch || !imageSource) {
        showCartFeedback('Impossible d’ajouter cet article : ses informations sont incomplètes.');
        return;
      }

      const quantityInput = button.closest('.tp-product-details-action-wrapper')?.querySelector('.tp-cart-input');
      const requestedQuantity = Number.parseInt(quantityInput?.value || '1', 10);
      const quantity = Number.isInteger(requestedQuantity) && requestedQuantity > 0
        ? Math.min(requestedQuantity, 99)
        : 1;
      const currency = { '$': 'USD', '€': 'EUR', '£': 'GBP' }[priceMatch[1]];
      const id = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-');

      try {
        addItem({
          id,
          name,
          price: Number(priceMatch[2].replace(',', '.')),
          currency,
          quantity,
          image: resolvePageAsset(imageSource),
        });
        showCartFeedback(`${name} a été ajouté au panier.`);
        if (button.classList.contains('tp-product-details-buy-now-btn')) {
          window.location.assign('/cart.html');
        }
      } catch (error) {
        showCartFeedback(error instanceof Error ? error.message : 'Le panier n’a pas pu être enregistré.');
      }
    };
    root?.addEventListener('click', preventUnsafeLinkNavigation, true);
    root?.addEventListener('click', addProductToCart, true);
    const stopScrollReveal = observeScrollReveal(root);
    const stickyHeader = root?.querySelector('#header-sticky');
    const backToTopWrapper = root?.querySelector('.back-to-top-wrapper');
    const backToTopButton = root?.querySelector('#back_to_top');
    const updateScrollState = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      stickyHeader?.classList.toggle('tp-header-sticky', scrollY > 48);
      backToTopWrapper?.classList.toggle('back-to-top-btn-show', scrollY > 300);
    };
    const scrollToTop = (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      root?.querySelector('.tp-header-logo a')?.focus({ preventScroll: true });
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
    };
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    backToTopButton?.addEventListener('click', scrollToTop, true);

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
      root?.removeEventListener('click', addProductToCart, true);
      window.removeEventListener('scroll', updateScrollState);
      backToTopButton?.removeEventListener('click', scrollToTop, true);
      stopScrollReveal();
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
