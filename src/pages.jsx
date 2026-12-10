import { useEffect, useRef, useState } from 'react';
import { Breadcrumbs, ProductBadges, ProductCard, ProductGallery } from './components';
import { AddToCart } from './cart-state';
import { FavoriteButton, useFavorites } from './favorites';
import { CompareLink, CompareToggle } from './compare-state';
import { ProductReviews } from './product-reviews';
import {
  catalogProducts, categories, categoriesById, findCategory, newArrivals, popular, productVariants,
} from './catalog-data';
import { catalogFilterOptions, defaultFilters, filterCatalog, filtersFromUrl } from './catalog-filters';
import { HomeFaq } from './home-faq';
import { HomeReviews } from './home-reviews';
import { HomeShowcase } from './phone-hero';
import {
  categoryUrl, formatPrice, pageUrl, productsById, productUrl, storeContact,
} from './shop';

export function Home() {
  return (
    <>
      <HomeShowcase />
      <ProductCarousel id="popular" title="Хиты продаж" trackLabel="Лента хитов продаж" items={popular} />
      <ProductCarousel id="new-arrivals" title="Новинки" trackLabel="Лента новинок" items={newArrivals} />
      <HomeReviews />
      <HomeFaq />
    </>
  );
}

const carouselPageSize = 5;

function ProductCarousel({ id, title, trackLabel, items }) {
  const track = useRef(null);
  const [visibleCount, setVisibleCount] = useState(2);
  const [activeIndex, setActiveIndex] = useState(0);
  const lastIndex = Math.max(0, items.length - visibleCount);
  const pageCount = Math.ceil(items.length / carouselPageSize);
  const activePage = Math.floor(activeIndex / carouselPageSize);
  const titleId = `${id}-title`;
  const trackId = `${id}-products`;

  function cardStep(element) {
    const [first, second] = element.children;
    return second ? second.getBoundingClientRect().left - first.getBoundingClientRect().left : 1;
  }

  function updateActive(element) {
    setActiveIndex(Math.round(element.scrollLeft / cardStep(element)));
  }

  function goTo(index) {
    const element = track.current;
    const position = Math.min(lastIndex, Math.max(0, index));
    element.scrollTo({ left: position * cardStep(element) });
  }

  useEffect(() => {
    const element = track.current;
    function measure() {
      setVisibleCount(Number(getComputedStyle(element).getPropertyValue('--carousel-visible')));
      updateActive(element);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, []);

  return (
    <section className="section product-carousel" id={id} aria-labelledby={titleId}>
      <div className="container">
        <div className="section-heading">
          <h2 id={titleId}>{title}</h2>
          {pageCount > 1 && (
            <div className="slide-dots" role="group" aria-label={`Страницы раздела «${title}»`}>
              {Array.from({ length: pageCount }, (_, page) => {
                const start = page * carouselPageSize;
                const end = Math.min(start + carouselPageSize, items.length);
                return <button key={start} type="button" aria-controls={trackId}
                  aria-label={`Страница ${page + 1} из ${pageCount}, товары ${start + 1}–${end}`}
                  aria-pressed={activePage === page} onClick={() => goTo(start)} />;
              })}
            </div>
          )}
        </div>
        <div id={trackId} className="product-carousel__track" ref={track} tabIndex={0}
          role="region" aria-label={trackLabel} onScroll={(event) => updateActive(event.currentTarget)}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return;
            const step = visibleCount === carouselPageSize ? carouselPageSize : 1;
            const positions = { ArrowLeft: activeIndex - step, ArrowRight: activeIndex + step, Home: 0, End: lastIndex };
            if (!Object.hasOwn(positions, event.key)) return;
            event.preventDefault();
            goTo(positions[event.key]);
          }}>
          {items.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
        <div className="product-carousel__footer">
          <a className="button button--outline" href={pageUrl('catalog')}>Каталог</a>
        </div>
      </div>
    </section>
  );
}

function CatalogGrid({ items, emptyMessage, fadePhotos = false }) {
  return (
    <section aria-label="Список товаров">
      {items.length ? (
        <div className="products-grid products-grid--catalog">
          {items.map((product) => <ProductCard key={product.id} product={product} kind="catalog" titleTag="h2" fadePhoto={fadePhotos} />)}
        </div>
      ) : <p className="surface empty-state">{emptyMessage}</p>}
    </section>
  );
}

export function Category({ query }) {
  const category = findCategory(query.get('category') ?? query.get('id'));
  const title = category?.name ?? 'Категория не найдена';
  const items = catalogProducts.filter(({ categoryId }) => categoryId === category?.id);
  return (
    <>
      <Breadcrumbs current={title} links={[[pageUrl('catalog'), 'Каталог']]} />
      <div className="page-heading page-heading--tools"><h1>{title}</h1><CompareLink /></div>
      <div className="section">
        <CatalogGrid items={items} emptyMessage="В этой категории пока нет товаров." />
      </div>
    </>
  );
}

export function Favorites() {
  const { favoriteIds } = useFavorites();
  const items = [...favoriteIds].reverse().map((id) => productsById.get(id)).filter(Boolean);
  return (
    <>
      <Breadcrumbs current="Избранное" />
      <div className="page-heading page-heading--tools"><h1>Избранное</h1><CompareLink /></div>
      <div className="section">
        {items.length ? <CatalogGrid items={items} /> : (
          <div className="surface empty-state favorites-empty">
            <p>Нажмите на сердечко рядом с товаром, чтобы сохранить его здесь.</p>
            <a className="button button--primary" href={pageUrl('catalog')}>Каталог</a>
          </div>
        )}
      </div>
    </>
  );
}

export function Catalog({ query }) {
  const [filters, setFilters] = useState(() => filtersFromUrl(query));
  const [filtersOpen, setFiltersOpen] = useState(() => query.has('category') || query.has('id') || query.has('brand'));
  const options = catalogFilterOptions(filters.category);
  const filtered = filterCatalog(filters);
  const invalidPrice = filters.from !== '' && filters.to !== '' && Number(filters.from) > Number(filters.to);

  function updateFilters(patch) {
    setFilters((previous) => ({ ...previous, ...patch }));
  }

  function changeCategory(event) {
    const category = event.target.value;
    const { brands } = catalogFilterOptions(category);
    updateFilters({ category, brand: brands.includes(filters.brand) ? filters.brand : '', specs: {} });
  }

  return (
    <>
      <Breadcrumbs current="Каталог" />
      <div className="page-heading page-heading--tools"><h1>Каталог</h1><CompareLink /></div>
      <div className="catalog-layout section">
        <aside className="catalog-filters surface" aria-label="Фильтры каталога">
          <h2 className="catalog-filters__title">Подбор товаров</h2>
          <button className="catalog-filters__toggle button button--outline" type="button" aria-expanded={filtersOpen}
            aria-controls="catalog-filter-fields" onClick={() => setFiltersOpen(!filtersOpen)}>
            {filtersOpen ? 'Свернуть фильтры' : 'Открыть фильтры'}
          </button>
          <div id="catalog-filter-fields" className={`catalog-filters__body${filtersOpen ? ' catalog-filters__body--expanded' : ''}`}>
            <div className="catalog-filters__options">
              <div className="field">
                <label htmlFor="catalog-search">Поиск по названию</label>
                <input id="catalog-search" type="search" placeholder="Например, AirPods"
                  value={filters.search} onChange={(event) => updateFilters({ search: event.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="catalog-category">Категория</label>
                <select id="catalog-category" value={filters.category} onChange={changeCategory}>
                  <option value="all">Все категории</option>
                  {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="catalog-brand">Бренд</label>
                <select id="catalog-brand" value={filters.brand} onChange={(event) => updateFilters({ brand: event.target.value })}>
                  <option value="">Все бренды</option>
                  {options.brands.map((brand) => <option key={brand}>{brand}</option>)}
                </select>
              </div>
              <fieldset className="catalog-filter-group">
                <legend>Цена, ₽</legend>
                <div className="catalog-filters__price">
                  <div className="field">
                    <input aria-label="Цена от" id="catalog-price-from" type="number" min="0" inputMode="numeric" placeholder="От"
                      aria-invalid={invalidPrice || undefined} aria-describedby={invalidPrice ? 'catalog-price-notice' : undefined}
                      value={filters.from} onChange={(event) => updateFilters({ from: event.target.value })} />
                  </div>
                  <div className="field">
                    <input aria-label="Цена до" id="catalog-price-to" type="number" min="0" inputMode="numeric" placeholder="До"
                      aria-invalid={invalidPrice || undefined} aria-describedby={invalidPrice ? 'catalog-price-notice' : undefined}
                      value={filters.to} onChange={(event) => updateFilters({ to: event.target.value })} />
                  </div>
                </div>
                {invalidPrice && <p className="catalog-filters__notice" id="catalog-price-notice" role="alert">Цена «от» должна быть меньше или равна цене «до».</p>}
              </fieldset>
              <fieldset className="catalog-filter-group">
                <legend>Подборки</legend>
                <div className="catalog-filters__toggles">
                  <label><input type="checkbox" checked={filters.hit} onChange={(event) => updateFilters({ hit: event.target.checked })} />Хиты</label>
                  <label><input type="checkbox" checked={filters.fresh} onChange={(event) => updateFilters({ fresh: event.target.checked })} />Новинки</label>
                </div>
              </fieldset>
              {options.specs.map(({ id, label, options: values }) => (
                <div className="field" key={id}>
                  <label htmlFor={`catalog-spec-${id}`}>{label}</label>
                  <select id={`catalog-spec-${id}`} value={filters.specs[id] ?? ''} onChange={(event) => {
                    updateFilters({ specs: { ...filters.specs, [id]: event.target.value } });
                  }}>
                    <option value="">Любое значение</option>
                    {values.map((value) => <option key={value}>{value}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <button className="button button--outline" type="button" onClick={() => setFilters(defaultFilters)}>Сбросить фильтры</button>
          </div>
        </aside>
        <div className="catalog-results">
          <div className="catalog-results__toolbar">
            <p className="count" role="status">Найдено товаров: {filtered.length}</p>
            <div className="field catalog-results__sort">
              <label htmlFor="catalog-sort">Сортировка</label>
              <select id="catalog-sort" value={filters.sort} onChange={(event) => updateFilters({ sort: event.target.value })}>
                <option value="default">По умолчанию</option>
                <option value="price-asc">Сначала дешевле</option>
                <option value="price-desc">Сначала дороже</option>
                <option value="name">По названию</option>
              </select>
            </div>
          </div>
          <CatalogGrid items={filtered} emptyMessage="По выбранным параметрам товары не найдены." fadePhotos />
        </div>
      </div>
    </>
  );
}

function ProductVariants({ product }) {
  const { label, options } = productVariants(product);
  if (options.length < 2) return null;

  return (
    <nav className="product-variants" aria-labelledby="product-variant-heading">
      <p id="product-variant-heading">{label}</p>
      <ul>
        {options.map((option) => (
          <li key={option.id}>
            <a href={productUrl(option)} aria-current={option.id === product.id ? 'page' : undefined}>
              {option.color && (
                <span className="product-variants__swatch" style={{ backgroundColor: option.color.swatch }} aria-hidden="true" />
              )}
              {option.edition?.label ?? option.color?.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Product({ query }) {
  const product = productsById.get(query.get('id'));
  const title = product?.name ?? 'Товар не найден';
  const category = product && categoriesById.get(product.categoryId);

  return (
    <>
      <Breadcrumbs links={[[pageUrl('catalog'), 'Каталог'], ...(category ? [[categoryUrl(category.id), category.name]] : [])]} current={title} />
      {product ? (
        <article className="product-page section">
          <div className="product-overview surface">
            <ProductGallery key={product.id} product={product} />
            <div className="product-overview__info">
              {category && <a className="category-label" href={categoryUrl(category.id)}>{category.name}</a>}
              <h1>{product.name}</h1>
              <p className="product-page__summary">{product.summary}</p>
              <ProductBadges product={product} />
              <ProductVariants product={product} />
              <dl className="product-facts">
                {product.specs.slice(0, 3).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
              </dl>
              <div className="product-detail-links">
                <a className="product-overview__spec-link" href="#product-specifications">Все характеристики</a>
                <a className="product-overview__spec-link" href="#product-reviews">Отзывы о товаре</a>
              </div>
              <div className="product-purchase">
                <div className="product-price">
                  <span>Цена</span>
                  <strong>{formatPrice(product.price)}</strong>
                </div>
                <div className="product-purchase__actions">
                  <FavoriteButton product={product} />
                  <AddToCart product={product} primary />
                </div>
              </div>
              <div className="product-compare"><CompareToggle product={product} /><CompareLink /></div>
            </div>
          </div>
          <div className="product-description">
            <section aria-labelledby="product-description-title">
              <h2 id="product-description-title">Описание</h2>
              <p>{product.description}</p>
            </section>
            <table className="product-table" id="product-specifications">
              <caption>Характеристики</caption>
              <thead><tr><th scope="col">Параметр</th><th scope="col">Значение</th></tr></thead>
              <tbody>
                {product.specs.map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}
              </tbody>
            </table>
          </div>
          <ProductReviews key={product.id} product={product} />
        </article>
      ) : (
        <section className="section">
          <h1>{title}</h1>
          <p><a className="button button--primary" href={pageUrl('catalog')}>Каталог</a></p>
        </section>
      )}
    </>
  );
}

export function Contacts() {
  return (
    <>
      <Breadcrumbs current="Контакты" />
      <div className="page-heading"><h1>Контакты</h1><p>Контактные данные учебного магазина.</p></div>
      <div className="contacts-grid section">
        <section className="surface contact-panel">
          <h2>Связаться с Corekit</h2>
          <address>
            <div><span>Телефон</span><a href={storeContact.phoneHref}>{storeContact.phone}</a></div>
            <div><span>Электронная почта</span><a href={`mailto:${storeContact.email}`}>{storeContact.email}</a></div>
            <div><span>Город</span><strong>Москва</strong></div>
            <div><span>Адрес</span><strong>{storeContact.address}</strong></div>
            <div><span>Режим работы</span><strong>{storeContact.hours}</strong></div>
          </address>
        </section>
        <section className="surface contact-panel">
          <h2>Заказы</h2>
          <p>Добавьте технику из каталога, чтобы рассчитать стоимость заказа и доставки.</p>
          <a className="button button--primary" href={pageUrl('catalog')}>Перейти к товарам</a>
        </section>
      </div>
    </>
  );
}
