import { useLayoutEffect } from 'react';

const targets = [
  '.page-heading', '.section-heading', '.product-card', '.product-carousel__footer',
  '.home-reviews h2', '.review-form', '.review-list__header', '.review-card',
  '.home-faq h2', '.home-faq__item', '.catalog-filters', '.empty-state',
  '.product-gallery', '.product-overview__info', '.product-description > *',
  '.about-intro', '.about-hero__art', '.about-section-heading', '.about-selection__card', '.about-visit__panel',
  '.contact-panel', '.site-footer__columns > *', '.site-footer__legal',
].join(', ');

const pendingReveal = 'reveal-pending';
const activeReveal = 'scroll-reveal';
const catalogCard = '.catalog-results .product-card';

function isInViewport(target, bounds) {
  const rect = target.getBoundingClientRect();
  return rect.top < Math.min(window.innerHeight, bounds?.bottom ?? Infinity)
    && rect.bottom > Math.max(0, bounds?.top ?? 0)
    && rect.left < Math.min(window.innerWidth, bounds?.right ?? Infinity)
    && rect.right > Math.max(0, bounds?.left ?? 0);
}

function visitTargets(node, visit) {
  if (node.nodeType !== Node.ELEMENT_NODE) return;
  if (node.matches(targets)) visit(node);
  node.querySelectorAll(targets).forEach(visit);
}

export function useScrollReveal() {
  useLayoutEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const root = document.getElementById('root');
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const nodes = root.querySelectorAll(targets);
    const revealed = new WeakSet();
    const observer = new IntersectionObserver(reveal, { rootMargin: '14px 0px' });
    const catalogObserver = new IntersectionObserver(reveal, { rootMargin: '0px 0px -48px' });

    function reveal(entries, source) {
      let delay = 0;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !target.classList.contains(pendingReveal) || !root.contains(target)) continue;
        source.unobserve(target);
        revealed.add(target);
        if (!motion.matches || target.contains(document.activeElement)) {
          clearReveal(target);
          continue;
        }
        target.style.setProperty('--reveal-delay', `${delay}ms`);
        target.classList.replace(pendingReveal, activeReveal);
        if (source !== catalogObserver) delay = Math.min(delay + 24, 72);
      }
    }

    function observe(target) {
      if (revealed.has(target) || !root.contains(target)) return;
      target.classList.add(pendingReveal);
      (target.matches(catalogCard) ? catalogObserver : observer).observe(target);
    }

    function unobserve(target) {
      observer.unobserve(target);
      catalogObserver.unobserve(target);
    }

    // Keep the first screen visible and prepare only content outside its scroll bounds.
    const clippedBounds = new Map();
    const pending = [];
    for (const target of nodes) {
      const clip = target.closest('.product-carousel__track, .review-list__scroll');
      if (clip && !clippedBounds.has(clip)) clippedBounds.set(clip, clip.getBoundingClientRect());
      if (isInViewport(target, clippedBounds.get(clip))) revealed.add(target);
      else pending.push(target);
    }
    pending.forEach(observe);

    const changes = new MutationObserver((records) => {
      const added = new Set();
      for (const { addedNodes, removedNodes } of records) {
        removedNodes.forEach((node) => visitTargets(node, (target) => {
          if (!root.contains(target)) unobserve(target);
        }));
        addedNodes.forEach((node) => visitTargets(node, (target) => added.add(target)));
      }
      const visibleCatalogCards = [...added].filter((target) => target.matches(catalogCard) && isInViewport(target));
      for (const target of visibleCatalogCards) {
        revealed.add(target);
        unobserve(target);
        clearReveal(target);
      }
      added.forEach(observe);
    });
    changes.observe(root, { childList: true, subtree: true });

    function clearReveal(target) {
      target.classList.remove(pendingReveal, activeReveal);
      target.style.removeProperty('--reveal-delay');
    }

    function showFocused(event) {
      const target = event.target.closest(`.${pendingReveal}, .${activeReveal}`);
      if (!target) return;
      unobserve(target);
      revealed.add(target);
      clearReveal(target);
    }

    function finishReveal(event) {
      if (event.animationName === activeReveal) clearReveal(event.target);
    }

    root.addEventListener('focusin', showFocused);
    root.addEventListener('animationend', finishReveal);
    root.addEventListener('animationcancel', finishReveal);
    return () => {
      changes.disconnect();
      observer.disconnect();
      catalogObserver.disconnect();
      root.removeEventListener('focusin', showFocused);
      root.removeEventListener('animationend', finishReveal);
      root.removeEventListener('animationcancel', finishReveal);
      root.querySelectorAll(`.${pendingReveal}, .${activeReveal}`).forEach(clearReveal);
    };
  }, []);
}
