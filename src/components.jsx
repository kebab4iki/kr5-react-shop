import { useEffect, useRef, useState } from 'react';
import { formatPrice, imageUrl, pageUrl, productUrl, storeContact } from './shop';
import { AddToCart, CartIcon, useCart } from './cart-state';
import { CompareToggle } from './compare-state';
import { responsiveSource, thumbnailUrl } from './responsive-image';
import { FavoriteButton, HeartIcon } from './favorites';
import { useLanguage } from './language';
import { SiteSearch } from './search-ui';

const nav = [
  ['index', 'Главная', 'Home'], ['catalog', 'Каталог', 'Catalog'], ['stores', 'Магазины', 'Stores'],
  ['about', 'О нас', 'About'], ['contacts', 'Контакты', 'Contacts'],
];

export function Brand() {
  const { t } = useLanguage();
  return (
    <a className="brand" href={pageUrl('index')} aria-label={t('Corekit — главная', 'Corekit — home')}>
      <span className="brand__mark"><img src={imageUrl('corekit-mark.png')} alt="" width="36" height="36" /></span>
      <img className="brand__wordmark" src={imageUrl('corekit-wordmark.png')} alt="" width="112" height="16" />
    </a>
  );
}

function CompareIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
    <path d="M5 19v-6m7 6V5m7 14V9M3 19h18" />
  </svg>;
}

function ProfileIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
    <circle cx="12" cy="8" r="3.3" /><path d="M5 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1" strokeLinecap="round" />
  </svg>;
}

const shortcuts = [
  ['compare', 'Сравнение', 'Compare', CompareIcon],
  ['favorites', 'Избранное', 'Favorites', HeartIcon],
  ['account', 'Профиль', 'Profile', ProfileIcon],
];

function LanguageFlag({ language }) {
  return (
    <svg className="header-language__flag" viewBox="0 0 24 16" aria-hidden="true">
      {language === 'ru' ? (
        <>
          <path fill="#fff" d="M0 0h24v16H0z" />
          <path fill="#204faa" d="M0 5.33h24v5.34H0z" />
          <path fill="#d5444a" d="M0 10.67h24V16H0z" />
        </>
      ) : (
        <>
          <path fill="#233770" d="M0 0h24v16H0z" />
          <path stroke="#fff" strokeWidth="3.5" d="m0 0 24 16M24 0 0 16" />
          <path stroke="#cf364b" strokeWidth="1.25" d="m0 0 24 16M24 0 0 16" />
          <path stroke="#fff" strokeWidth="5" d="M12 0v16M0 8h24" />
          <path stroke="#cf364b" strokeWidth="2.8" d="M12 0v16M0 8h24" />
        </>
      )}
    </svg>
  );
}

const siteLanguages = [['ru', 'Русский'], ['en', 'English']];

function LanguagePicker() {
  const { language, setLanguage, t } = useLanguage();
  const picker = useRef(null);
  const trigger = useRef(null);
  const currentLabel = siteLanguages.find(([id]) => id === language)[1];

  useEffect(() => {
    function dismiss(event) {
      if (!picker.current.contains(event.target)) picker.current.open = false;
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, []);

  function closePicker() {
    trigger.current.focus();
    picker.current.open = false;
  }

  function handleKeys(event) {
    if (event.key === 'Escape' && picker.current.open) {
      event.preventDefault();
      closePicker();
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    picker.current.open = true;
    const options = [...picker.current.querySelectorAll('button')];
    const focused = options.indexOf(event.target);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const next = focused === -1 ? (step === 1 ? 0 : options.length - 1) : (focused + step + options.length) % options.length;
    options[next].focus();
  }

  return (
    <details className="header-language" ref={picker} onKeyDown={handleKeys}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
      }}>
      <summary className="header-language__trigger" ref={trigger}
        aria-label={t(`Язык сайта: ${currentLabel}`, `Site language: ${currentLabel}`)}>
        <LanguageFlag language={language} />
        <span>{language.toUpperCase()}</span>
        <svg className="header-language__chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor"
          strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m3.5 6 4.5 4 4.5-4" />
        </svg>
      </summary>
      <ul className="header-language__options">
        {siteLanguages.map(([id, label]) => (
          <li key={id}>
            <button type="button" lang={id} aria-pressed={language === id}
              onClick={() => { setLanguage(id); closePicker(); }}>
              <LanguageFlag language={id} /><span>{label}</span>
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function Header({ page, compact, search }) {
  const { t } = useLanguage();
  const { quantities } = useCart();
  const cartCount = [...quantities.values()].reduce((total, count) => total + count, 0);
  const active = page === 'category' || page === 'product' ? 'catalog' : page;
  return (
    <div className="site-header-slot">
      <header className={`site-header${compact ? ' site-header--compact' : ''}`} id="top">
        <a className="skip-link" href="#main">{t('Перейти к содержанию', 'Skip to content')}</a>
        <div className="container site-header__inner">
          <Brand />
          <nav className="site-nav" aria-label={t('Основная навигация', 'Main navigation')}>
            <ul className="site-nav__list">
              {nav.map(([id, ru, en]) => (
                <li key={id}>
                  <a className="site-nav__link" href={pageUrl(id)} aria-current={active === id ? 'page' : undefined}>{t(ru, en)}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="header-actions">
            <LanguagePicker />
            <a className="button button--outline header-cart" href={pageUrl('cart')}
              aria-current={page === 'cart' ? 'page' : undefined}
              aria-label={cartCount ? t(`Корзина, товаров: ${cartCount}`, `Cart, items: ${cartCount}`) : t('Корзина', 'Cart')}>
              <CartIcon />
              <span className="header-cart__label">{t('Корзина', 'Cart')}</span>
              {cartCount > 0 && <span className="header-cart__count" aria-hidden="true">{cartCount > 99 ? '99+' : cartCount}</span>}
            </a>
          </div>
          <div className="header-tools">
            <SiteSearch initialQuery={search} />
            <div className="header-shortcuts">
              {shortcuts.map(([id, ru, en, Icon]) => (
                <a key={id} className={`header-shortcut header-shortcut--${id}`} href={pageUrl(id)}
                  aria-label={t(ru, en)} aria-current={active === id ? 'page' : undefined}>
                  <Icon /><span>{t(ru, en)}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </header>
    </div>
  );
}

export function StoresLink() {
  const { t } = useLanguage();
  return <a href={pageUrl('stores')}>{t('Наши магазины', 'Our stores')}</a>;
}

export function Footer() {
  const { t } = useLanguage();
  const contacts = [
    ['⌖', t('Адреса', 'Locations'), <StoresLink />],
    ['☎︎', t('Телефон', 'Phone'), <a href={storeContact.phoneHref}>{storeContact.phone}</a>],
    ['◷', t('Режим работы', 'Opening hours'), storeContact.hours],
    ['✉︎', t('Почта', 'Email'), <a href={`mailto:${storeContact.email}`}>{storeContact.email}</a>],
  ];

  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__columns">
          <div className="site-footer__about">
            <Brand />
            <p>{t('Магазин техники и аксессуаров для работы, учёбы и дома.', 'Electronics and accessories for work, study and home.')}</p>
          </div>
          <nav aria-labelledby="footer-links">
            <h2 id="footer-links">{t('Разделы', 'Pages')}</h2>
            <ul className="site-footer__links">
              {nav.map(([id, ru, en]) => <li key={id}><a href={pageUrl(id)}>{t(ru, en)}</a></li>)}
              {shortcuts.map(([id, ru, en]) => <li key={id}><a href={pageUrl(id)}>{t(ru, en)}</a></li>)}
              <li><a href={pageUrl('cart')}>{t('Корзина', 'Cart')}</a></li>
            </ul>
          </nav>
          <section aria-labelledby="footer-contacts">
            <h2 id="footer-contacts">{t('Адрес и связь', 'Visit and contact')}</h2>
            <address className="site-footer__contacts">
              <dl>
                {contacts.map(([icon, label, content]) => (
                  <div key={label} className="site-footer__contact">
                    <dt><span className="site-footer__icon" aria-hidden="true">{icon}</span>{label}</dt>
                    <dd>{content}</dd>
                  </div>
                ))}
              </dl>
            </address>
          </section>
        </div>
        <p className="site-footer__legal">© 2026 Corekit. {t('Все права защищены.', 'All rights reserved.')}</p>
      </div>
    </footer>
  );
}

export function BackToTop({ visible }) {
  const { t } = useLanguage();
  return (
    <button className="back-to-top" type="button" aria-label={t('Вернуться наверх', 'Back to top')} disabled={!visible}
      onClick={() => {
        document.querySelector('.site-header .brand')?.focus({ preventScroll: true });
        window.scrollTo({ top: 0 });
      }}>
      <span className="back-to-top__arrow" aria-hidden="true" />
    </button>
  );
}

export function Breadcrumbs({ links = [], current }) {
  const { t } = useLanguage();
  return (
    <nav className="breadcrumbs" aria-label={t('Хлебные крошки', 'Breadcrumbs')}>
      <ol>
        <li><a href={pageUrl('index')}>{t('Главная', 'Home')}</a></li>
        {links.map(([href, label]) => <li key={href}><a href={href}>{label}</a></li>)}
        <li aria-current="page">{current}</li>
      </ol>
    </nav>
  );
}

const cardSizes = '(min-width: 1380px) 214px, (min-width: 1120px) 17vw, (min-width: 960px) 21vw, (min-width: 768px) 28vw, 43vw';
const catalogSizes = '(min-width: 1380px) 360px, (min-width: 1280px) 26vw, (min-width: 1024px) 39vw, 43vw';
const detailSizes = '(min-width: 1380px) 590px, (min-width: 900px) 44vw, 86vw';

function showLoadedPhoto({ currentTarget: photo }) {
  const show = () => photo.setAttribute('data-photo-ready', '');
  if (photo.decode && photo.naturalWidth) photo.decode().then(show, show);
  else show();
}

function GiftCardArtwork({ amount }) {
  const { t } = useLanguage();
  return (
    <div className="gift-card-art" data-value={amount}>
      <div className="gift-card-art__content">
        <div className="gift-card-art__brand">
          <img src={imageUrl('corekit-mark.png')} alt="" />
          <img src={imageUrl('corekit-wordmark.png')} alt="" />
        </div>
        <div><span>{t('Подарочная карта', "Gift card")}</span><strong>{formatPrice(amount)}</strong></div>
      </div>
    </div>
  );
}

function productVisualStyle(product) {
  if (product.giftValue) return ' product-visual--gift';
  if (!product.image) return ' product-visual--empty';
  return product.gallery?.length ? ' product-card__visual--photo' : '';
}

export function ProductImage({ product, image = product.image, kind = 'card', eager = false, decorative = false, fadeIn = false }) {
  const { t } = useLanguage();
  if (product.giftValue) return <GiftCardArtwork amount={product.giftValue} />;
  if (!image) return <span className="product-placeholder" aria-hidden={decorative || undefined}>{t('Фото пока нет', "Photo unavailable")}</span>;
  const sizes = kind === 'detail' ? detailSizes : kind === 'catalog' ? catalogSizes : cardSizes;
  const srcset = responsiveSource(image.filename, image.variants);
  return (
    <picture>
      {srcset && <source srcSet={srcset} sizes={sizes} />}
      <img src={imageUrl(image.filename)} lang={decorative ? undefined : "ru"} alt={decorative ? '' : image.alt ?? product.name}
        width={image.width} height={image.height} loading={eager ? 'eager' : 'lazy'} decoding="async"
        data-fade-in={fadeIn ? '' : undefined} onLoad={fadeIn ? showLoadedPhoto : undefined} onError={fadeIn ? showLoadedPhoto : undefined} />
    </picture>
  );
}

export function ProductGallery({ product }) {
  const { t } = useLanguage();
  const [selected, setSelected] = useState(0);
  const photos = [product.image, ...(product.gallery ?? [])];

  return (
    <div className="product-gallery">
      <div className={`product-detail__visual product-card__visual--${product.id}${productVisualStyle(product)}`}>
        <ProductImage product={product} image={photos[selected]} kind="detail" eager />
      </div>
      {photos.length > 1 && (
        <div className="product-gallery__thumbs" role="group" aria-label={t('Фотографии товара', "Product photos")}>
          {photos.map((photo, index) => (
            <button key={photo.filename} type="button" aria-label={t(`Фото ${index + 1} из ${photos.length}`, `Photo ${index + 1} of ${photos.length}`)}
              aria-pressed={selected === index} onClick={() => setSelected(index)}>
              <img src={thumbnailUrl(photo.filename)} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProductBadges({ product }) {
  const { t } = useLanguage();
  if (!product.isHit && !product.isNew) return null;

  return (
    <ul className="product-badges">
      {product.isHit && <li className="product-badge product-badge--hit">{t('Хит', "Best seller")}</li>}
      {product.isNew && <li className="product-badge product-badge--new">{t('Новинка', "New")}</li>}
    </ul>
  );
}

export function ProductCard({ product, kind, titleTag = 'h3', fadePhoto = false }) {
  const { t, categoryLabel } = useLanguage();
  const Title = titleTag;
  const inCatalog = kind === 'catalog';
  return (
    <article className="product-card">
      <a href={productUrl(product)} className={`product-card__visual product-card__visual--${product.id}${productVisualStyle(product)}`}
        aria-label={product.image || product.giftValue ? undefined : t(`Подробнее о товаре «${product.name}»`, `View ${product.name}`)}>
        <ProductImage product={product} kind={kind} decorative={!product.image} fadeIn={fadePhoto} />
      </a>
      <ProductBadges product={product} />
      <FavoriteButton product={product} />
      <div className={`product-card__body${inCatalog ? ' product-card__body--catalog' : ''}`}>
        <span className="product-card__category">{categoryLabel(product.categoryId, product.category)}</span>
        <Title><a href={productUrl(product)}>{product.name}</a></Title>
        <p lang="ru">{product.summary}</p>
        <div className="product-card__actions">
          <div className="product-price">
            <span>{t('Цена', 'Price')}</span>
            <strong>{formatPrice(product.price)}</strong>
          </div>
          {inCatalog ? <CompareToggle product={product} /> : <AddToCart product={product} />}
        </div>
        {inCatalog && <AddToCart product={product} primary />}
      </div>
    </article>
  );
}
