const revealTargets = [
  '.cixam-learning-intro',
  '.cixam-learning-card',
  '.cixam-theme-card',
  '.cixam-profile-avatar',
  '.cixam-profile-save',
  '.cixam-cart-summary',
  '.cixam-quiz-result',
  '.cixam-quiz-panel',
  '.cixam-stat-card',
  '.cixam-lexicon-item',
  'main h1',
  'main .tp-course-item',
  'main .tp-shop-product-item',
  'main .tp-category-item',
  'main .tp-feature-item',
  'main .tp-testimonial-item',
  'main .tp-profile-info',
  'main .tpd-content-layout > div',
  'main .tp-dashboard-tab',
  'footer .tp-footer-widget',
].join(',');

const revealTypes = ['up', 'left', 'right', 'scale'];

export function observeScrollReveal(root) {
  if (!root || !('IntersectionObserver' in window)) return () => {};
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  const elements = [...root.querySelectorAll(revealTargets)].filter((element) => (
    !element.closest('.wow, .cartmini__area, #loading')
  ));
  if (elements.length === 0) return () => {};

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('cixam-reveal-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });

  elements.forEach((element, index) => {
    element.classList.add('cixam-reveal');
    element.dataset.cixamReveal = revealTypes[index % revealTypes.length];
    element.style.setProperty('--cixam-reveal-delay', `${(index % 4) * 70}ms`);
    observer.observe(element);
  });

  return () => observer.disconnect();
}
