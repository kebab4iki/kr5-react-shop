import { useLanguage } from './language';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { featuredPhone } from './catalog-data';
import { iphone18Finishes, iphone18Title } from './iphone-18-pro';
import { gamesAndGiftsId, giftCardType, gtaStandardId } from './new-catalog-products';
import { responsiveSource } from './responsive-image';
import { assetUrl, imageUrl, pageUrl, productUrl } from './shop';
import { AddToCart } from './cart-state';

const wideScreen = '(min-width: 768px)';
const reducedMotion = '(prefers-reduced-motion: reduce)';
const posterUrl = (width) => imageUrl(`iphone-lineup-studio-${width}.webp`);
const posterSet = (widths) => widths.map((width) => `${posterUrl(width)} ${width}w`).join(', ');
const widePosters = posterSet([960, 1280, 1920, 2560]);
const mobilePosters = posterSet([360, 656]);
const promoSizes = '(min-width: 768px) 100vw, 960px';

const promos = [
  {
    id: 'gta', name: 'GTA VI', title: 'Два героя, один штат, тысячи возможностей', englishTitle: 'Two characters, one state, thousands of possibilities',
    description: 'Купить в Corekit', englishDescription: 'Shop at Corekit',
    action: 'Подробнее', englishAction: 'View details', destination: 'product', params: { id: gtaStandardId },
  },
  {
    id: 'gift', name: 'Подарочные карты', title: 'Подарочные карты', englishTitle: 'Gift cards',
    description: 'Свобода выбора в одном подарке', englishDescription: 'Give them the freedom to choose',
    action: 'Выбрать номинал', englishAction: 'Choose an amount', destination: 'catalog', params: { category: gamesAndGiftsId, type: giftCardType },
  },
  {
    id: 'bork', name: 'BORK', title: 'Технологии как искусство', englishTitle: 'Technology as art',
    description: 'Новинки для вас и вашего дома', englishDescription: 'New arrivals for you and your home',
    action: 'Смотреть товары', englishAction: 'Browse products', destination: 'catalog', params: { brand: 'BORK' },
  },
];
const slideNames = [iphone18Title, ...promos.map(({ name }) => name)];
const slideInterval = 15000;
const slideTransition = 600;

export function HomeShowcase() {
  const { t } = useLanguage();
  const [slides, setSlides] = useState({ active: 0, previous: null });
  const { active, previous } = slides;
  const [introComplete, setIntroComplete] = useState(() => globalThis.matchMedia?.(reducedMotion).matches ?? true);
  const [contentFocused, setContentFocused] = useState(false);
  const viewport = useRef(null);
  const currentSlide = useRef(null);
  const finishIntro = useCallback(() => setIntroComplete(true), []);
  const showSlide = useCallback((next) => {
    setSlides((current) => current.active === next ? current : { active: next, previous: current.active });
  }, []);

  useLayoutEffect(() => {
    const slide = currentSlide.current;
    const stage = viewport.current;
    const fit = () => { stage.style.setProperty('--showcase-height', `${slide.offsetHeight}px`); };
    const observer = new ResizeObserver(fit);
    fit();
    observer.observe(slide);
    return () => observer.disconnect();
  }, [active]);

  useEffect(() => {
    if (!introComplete) return;
    if (navigator.connection?.saveData) return;
    for (const { id } of (matchMedia(wideScreen).matches ? promos : promos.slice(active, active + 1))) {
      const filename = `home-promo-${id}.webp`;
      const background = new Image();
      background.fetchPriority = 'low';
      const sources = responsiveSource(filename);
      if (sources) {
        background.sizes = promoSizes;
        background.srcset = sources;
      }
      background.src = imageUrl(filename);
    }
  }, [active, introComplete]);

  useEffect(() => {
    if (!introComplete || contentFocused) return;

    let timer;
    function schedule() {
      window.clearTimeout(timer);
      if (!document.hidden) {
        timer = window.setTimeout(() => showSlide((active + 1) % slideNames.length), slideInterval);
      }
    }
    schedule();
    document.addEventListener('visibilitychange', schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [active, contentFocused, introComplete, showSlide]);

  useEffect(() => {
    if (previous === null) return;
    const timer = window.setTimeout(() => {
      setSlides((current) => current === slides ? { active, previous: null } : current);
    }, slideTransition);
    return () => window.clearTimeout(timer);
  }, [active, previous, slides]);

  return (
    <section className="home-showcase" style={{ '--showcase-transition': `${slideTransition}ms` }} aria-label={t('Новости Corekit', "Corekit news")}>
      <div id="showcase-slide" className="home-showcase__viewport" ref={viewport}
        onFocus={() => setContentFocused(true)} onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setContentFocused(false);
        }}>
        {(previous === null ? [active] : [previous, active]).map((index) => {
          const current = index === active;
          const transitionClass = current ? (previous === null ? '' : ' home-showcase__slide--entering') : ' home-showcase__slide--leaving';
          return (
            <div key={index} className={`home-showcase__slide${transitionClass}`} ref={current ? currentSlide : undefined}
              inert={!current}>
              {index === 0 ? <PhoneHero intro={!introComplete} showPoster={finishIntro} />
                : <PromoSlide promo={promos[index - 1]} />}
            </div>
          );
        })}
      </div>
      <div className="home-showcase__controls">
        {introComplete && (
          <div className="slide-dots slide-dots--showcase" role="group" aria-label={t('Баннеры главной', "Featured banners")}>
            {slideNames.map((name, index) => (
              <button key={name} type="button" aria-controls="showcase-slide" aria-label={name}
                aria-pressed={active === index} onClick={() => showSlide(index)} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function PromoSlide({ promo }) {
  const { t } = useLanguage();
  const filename = `home-promo-${promo.id}.webp`;
  return (
    <div className={`promo promo--${promo.id}`}>
      <img className="promo__background" src={imageUrl(filename)} srcSet={responsiveSource(filename)} sizes={promoSizes} alt="" />
      <div className="promo__inner container">
        <div className="promo__copy">
          {promo.id === 'bork' && <img className="promo__logo" src={imageUrl('home-promo-bork-logo.webp')}
            width="427" height="79" alt="BORK" />}
          <h1>{t(promo.title, promo.englishTitle)}</h1>
          <p>{t(promo.description, promo.englishDescription)}</p>
          <a className="button button--primary" href={pageUrl(promo.destination, promo.params)}>{t(promo.action, promo.englishAction)}</a>
        </div>
      </div>
    </div>
  );
}

function PhoneHero({ intro, showPoster }) {
  const { t } = useLanguage();
  const [wide] = useState(() => globalThis.matchMedia?.(wideScreen).matches ?? false);
  const [posterReady, setPosterReady] = useState(false);
  const video = useRef(null);

  useEffect(() => {
    if (!intro) return;
    const player = video.current;
    const motion = matchMedia(reducedMotion);
    const width = matchMedia(wideScreen);
    const stopForPreference = (event) => { if (event.matches) showPoster(); };
    const startDeadline = window.setTimeout(showPoster, 6500);
    const clearDeadline = () => window.clearTimeout(startDeadline);
    let stallDeadline;
    function clearStallDeadline() {
      window.clearTimeout(stallDeadline);
    }
    function watchStall() {
      clearStallDeadline();
      stallDeadline = window.setTimeout(showPoster, 3500);
    }

    motion.addEventListener('change', stopForPreference);
    width.addEventListener('change', showPoster);
    player.addEventListener('playing', clearDeadline, { once: true });
    player.addEventListener('playing', clearStallDeadline);
    player.addEventListener('waiting', watchStall);
    if (motion.matches || width.matches !== wide) showPoster();
    else player.play().catch(showPoster);

    return () => {
      clearDeadline();
      clearStallDeadline();
      motion.removeEventListener('change', stopForPreference);
      width.removeEventListener('change', showPoster);
      player.removeEventListener('playing', clearDeadline);
      player.removeEventListener('playing', clearStallDeadline);
      player.removeEventListener('waiting', watchStall);
    };
  }, [intro, showPoster, wide]);

  return (
    <div className="hero">
      <div className="hero__art">
        <picture className="hero__poster" aria-hidden="true">
          <source media={wideScreen} type="image/webp" sizes="100vw"
            srcSet={widePosters} />
          <img src={posterUrl(656)} alt=""
            srcSet={mobilePosters}
            sizes="100vw" width="656" height="586" fetchPriority={intro ? 'low' : 'high'}
            onError={() => setPosterReady(false)} onLoad={() => setPosterReady(true)} />
        </picture>
        <h1 id="hero-title" className={!intro && !posterReady ? 'hero__title hero__title--visible' : 'hero__title'}>
          {iphone18Title}
        </h1>
        {intro && (
          <video ref={video} className="hero__animation" aria-hidden="true"
            autoPlay muted playsInline preload="auto" disablePictureInPicture
            src={assetUrl(`media/iphone-lineup-${wide ? 'desktop' : 'mobile'}-studio60.mp4`)}
            onEnded={showPoster} onError={showPoster} />
        )}
        <p className="hero__badge">{t('Новинка', "New")}</p>
      </div>
      <div className="hero__footer">
        <div className="hero__footer-inner container">
          <p className="hero__finishes">{t(iphone18Finishes.join(' · '), 'Burgundy · Blue · Silver · Black')}</p>
          <div className="hero__actions">
            <AddToCart product={featuredPhone} primary />
            <a className="button button--outline" href={productUrl(featuredPhone)}>{t('Подробнее', "View details")}</a>
          </div>
        </div>
      </div>
    </div>
  );
}
