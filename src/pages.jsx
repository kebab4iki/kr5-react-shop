import { useLanguage } from './language';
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
  const { t } = useLanguage();
  return (
    <>
      <HomeShowcase />
      <ProductCarousel id="popular" title={t('Хиты продаж', 'Best sellers')} trackLabel={t('Лента хитов продаж', 'Best sellers carousel')} items={popular} />
      <ProductCarousel id="new-arrivals" title={t('Новинки', 'New arrivals')} trackLabel={t('Лента новинок', 'New arrivals carousel')} items={newArrivals} />
      <HomeReviews />
      <HomeFaq />
    </>
  );
}

const carouselPageSize = 5;

const englishFilterLabels = {
  'Встроенная память': 'Storage', 'Диагональ': 'Screen size', 'Оперативная память': 'RAM',
  'Разрешение': 'Resolution', 'Тип матрицы': 'Panel type', 'Тип экрана': 'Display type',
  'Тип конструкции': 'Form factor', 'Время работы': 'Battery life', 'Подключение': 'Connection',
  'Совместимость': 'Compatibility', 'Интерфейс': 'Interface', 'Мощность': 'Power',
  'Поколение Wi-Fi': 'Wi-Fi generation', 'Тип печати': 'Print type', 'Вид товара': 'Product type',
  'Издание': 'Edition', 'Номинал': 'Value', 'Накопитель': 'Storage', 'Дисковод': 'Disc drive',
  'Способ приготовления': 'Brewing method', 'Используемый кофе': 'Coffee type', 'Цвет': 'Color',
};

function ProductCarousel({ id, title, trackLabel, items }) {
  const { t } = useLanguage();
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
            <div className="slide-dots" role="group" aria-label={t(`Страницы раздела «${title}»`, `${title} pages`)}>
              {Array.from({ length: pageCount }, (_, page) => {
                const start = page * carouselPageSize;
                const end = Math.min(start + carouselPageSize, items.length);
                return <button key={start} type="button" aria-controls={trackId}
                  aria-label={t(`Страница ${page + 1} из ${pageCount}, товары ${start + 1}–${end}`, `Page ${page + 1} of ${pageCount}, items ${start + 1}–${end}`)}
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
          <a className="button button--outline" href={pageUrl('catalog')}>{t('Каталог', "Catalog")}</a>
        </div>
      </div>
    </section>
  );
}

function CatalogGrid({ items, emptyMessage, fadePhotos = false }) {
  const { t } = useLanguage();
  return (
    <section aria-label={t('Список товаров', "Products")}>
      {items.length ? (
        <div className="products-grid products-grid--catalog">
          {items.map((product) => <ProductCard key={product.id} product={product} kind="catalog" titleTag="h2" fadePhoto={fadePhotos} />)}
        </div>
      ) : <p className="surface empty-state">{emptyMessage}</p>}
    </section>
  );
}

export function Category({ query }) {
  const { t, categoryLabel } = useLanguage();
  const category = findCategory(query.get('category') ?? query.get('id'));
  const title = category ? categoryLabel(category.id, category.name) : t('Категория не найдена', 'Category not found');
  const items = catalogProducts.filter(({ categoryId }) => categoryId === category?.id);
  return (
    <>
      <Breadcrumbs current={title} links={[[pageUrl('catalog'), t('Каталог', 'Catalog')]]} />
      <div className="page-heading page-heading--tools"><h1>{title}</h1><CompareLink /></div>
      <div className="section">
        <CatalogGrid items={items} emptyMessage={t('В этой категории пока нет товаров.', "There are no products in this category yet.")} />
      </div>
    </>
  );
}

export function Favorites() {
  const { t } = useLanguage();
  const { favoriteIds } = useFavorites();
  const items = [...favoriteIds].reverse().map((id) => productsById.get(id)).filter(Boolean);
  return (
    <>
      <Breadcrumbs current={t('Избранное', "Favorites")} />
      <div className="page-heading page-heading--tools"><h1>{t('Избранное', "Favorites")}</h1><CompareLink /></div>
      <div className="section">
        {items.length ? <CatalogGrid items={items} /> : (
          <div className="surface empty-state favorites-empty">
            <p>{t('Нажмите на сердечко рядом с товаром, чтобы сохранить его здесь.', "Tap the heart next to an item to save it here.")}</p>
            <a className="button button--primary" href={pageUrl('catalog')}>{t('Каталог', "Catalog")}</a>
          </div>
        )}
      </div>
    </>
  );
}

export function Catalog({ query }) {
  const { t, categoryLabel } = useLanguage();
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
      <Breadcrumbs current={t('Каталог', "Catalog")} />
      <div className="page-heading page-heading--tools"><h1>{t('Каталог', "Catalog")}</h1><CompareLink /></div>
      <div className="catalog-layout section">
        <aside className="catalog-filters surface" aria-label={t('Фильтры каталога', "Catalog filters")}>
          <h2 className="catalog-filters__title">{t('Подбор товаров', "Filter products")}</h2>
          <button className="catalog-filters__toggle button button--outline" type="button" aria-expanded={filtersOpen}
            aria-controls="catalog-filter-fields" onClick={() => setFiltersOpen(!filtersOpen)}>
            {filtersOpen ? t('Свернуть фильтры', 'Hide filters') : t('Открыть фильтры', 'Show filters')}
          </button>
          <div id="catalog-filter-fields" className={`catalog-filters__body${filtersOpen ? ' catalog-filters__body--expanded' : ''}`}>
            <div className="catalog-filters__options">
              <div className="field">
                <label htmlFor="catalog-search">{t('Поиск по названию', "Search by name")}</label>
                <input id="catalog-search" type="search" placeholder={t('Например, AirPods', "For example, AirPods")}
                  value={filters.search} onChange={(event) => updateFilters({ search: event.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="catalog-category">{t('Категория', "Category")}</label>
                <select id="catalog-category" value={filters.category} onChange={changeCategory}>
                  <option value="all">{t('Все категории', "All categories")}</option>
                  {categories.map(({ id, name }) => <option key={id} value={id}>{categoryLabel(id, name)}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="catalog-brand">{t('Бренд', "Brand")}</label>
                <select id="catalog-brand" value={filters.brand} onChange={(event) => updateFilters({ brand: event.target.value })}>
                  <option value="">{t('Все бренды', "All brands")}</option>
                  {options.brands.map((brand) => <option key={brand}>{brand}</option>)}
                </select>
              </div>
              <fieldset className="catalog-filter-group">
                <legend>{t('Цена, ₽', "Price, ₽")}</legend>
                <div className="catalog-filters__price">
                  <div className="field">
                    <input aria-label={t('Цена от', "Minimum price")} id="catalog-price-from" type="number" min="0" inputMode="numeric" placeholder={t('От', "From")}
                      aria-invalid={invalidPrice || undefined} aria-describedby={invalidPrice ? 'catalog-price-notice' : undefined}
                      value={filters.from} onChange={(event) => updateFilters({ from: event.target.value })} />
                  </div>
                  <div className="field">
                    <input aria-label={t('Цена до', "Maximum price")} id="catalog-price-to" type="number" min="0" inputMode="numeric" placeholder={t('До', "To")}
                      aria-invalid={invalidPrice || undefined} aria-describedby={invalidPrice ? 'catalog-price-notice' : undefined}
                      value={filters.to} onChange={(event) => updateFilters({ to: event.target.value })} />
                  </div>
                </div>
                {invalidPrice && <p className="catalog-filters__notice" id="catalog-price-notice" role="alert">{t('Цена «от» должна быть меньше или равна цене «до».', "The minimum price must be less than or equal to the maximum price.")}</p>}
              </fieldset>
              <fieldset className="catalog-filter-group">
                <legend>{t('Подборки', "Collections")}</legend>
                <div className="catalog-filters__toggles">
                  <label><input type="checkbox" checked={filters.hit} onChange={(event) => updateFilters({ hit: event.target.checked })} />{t('Хиты', "Best sellers")}</label>
                  <label><input type="checkbox" checked={filters.fresh} onChange={(event) => updateFilters({ fresh: event.target.checked })} />{t('Новинки', "New arrivals")}</label>
                </div>
              </fieldset>
              {options.specs.map(({ id, label, options: values }) => (
                <div className="field" key={id}>
                  <label htmlFor={`catalog-spec-${id}`}>{t(label, englishFilterLabels[label] ?? label)}</label>
                  <select id={`catalog-spec-${id}`} value={filters.specs[id] ?? ''} onChange={(event) => {
                    updateFilters({ specs: { ...filters.specs, [id]: event.target.value } });
                  }}>
                    <option value="">{t('Любое значение', "Any value")}</option>
                    {values.map((value) => <option key={value}>{value}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <button className="button button--outline" type="button" onClick={() => setFilters(defaultFilters)}>{t('Сбросить фильтры', "Reset filters")}</button>
          </div>
        </aside>
        <div className="catalog-results">
          <div className="catalog-results__toolbar">
            <p className="count" role="status">{t(`Найдено товаров: ${filtered.length}`, `${filtered.length} products found`)}</p>
            <div className="field catalog-results__sort">
              <label htmlFor="catalog-sort">{t('Сортировка', "Sort by")}</label>
              <select id="catalog-sort" value={filters.sort} onChange={(event) => updateFilters({ sort: event.target.value })}>
                <option value="default">{t('По умолчанию', "Default")}</option>
                <option value="price-asc">{t('Сначала дешевле', "Price low to high")}</option>
                <option value="price-desc">{t('Сначала дороже', "Price high to low")}</option>
                <option value="name">{t('По названию', "Name")}</option>
              </select>
            </div>
          </div>
          <CatalogGrid items={filtered} emptyMessage={t('По выбранным параметрам товары не найдены.', "No products match these filters.")} fadePhotos />
        </div>
      </div>
    </>
  );
}

function ProductVariants({ product }) {
  const { t } = useLanguage();
  const { label, options } = productVariants(product);
  if (options.length < 2) return null;

  return (
    <nav className="product-variants" aria-labelledby="product-variant-heading">
      <p id="product-variant-heading">{t(label, englishFilterLabels[label] ?? label)}</p>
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
  const { t, categoryLabel } = useLanguage();
  const product = productsById.get(query.get('id'));
  const title = product?.name ?? t('Товар не найден', 'Product not found');
  const category = product && categoriesById.get(product.categoryId);

  return (
    <>
      <Breadcrumbs links={[[pageUrl('catalog'), t('Каталог', 'Catalog')], ...(category ? [[categoryUrl(category.id), categoryLabel(category.id, category.name)]] : [])]} current={title} />
      {product ? (
        <article className="product-page section">
          <div className="product-overview surface">
            <ProductGallery key={product.id} product={product} />
            <div className="product-overview__info">
              {category && <a className="category-label" href={categoryUrl(category.id)}>{categoryLabel(category.id, category.name)}</a>}
              <h1>{product.name}</h1>
              <p className="product-page__summary" lang="ru">{product.summary}</p>
              <ProductBadges product={product} />
              <ProductVariants product={product} />
              <dl className="product-facts" lang="ru">
                {product.specs.slice(0, 3).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
              </dl>
              <div className="product-detail-links">
                <a className="product-overview__spec-link" href="#product-specifications">{t('Все характеристики', "All specifications")}</a>
                <a className="product-overview__spec-link" href="#product-reviews">{t('Отзывы о товаре', "Product reviews")}</a>
              </div>
              <div className="product-purchase">
                <div className="product-price">
                  <span>{t('Цена', "Price")}</span>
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
              <h2 id="product-description-title">{t('Описание', "Description")}</h2>
              <p lang="ru">{product.description}</p>
            </section>
            <table className="product-table" id="product-specifications">
              <caption>{t('Характеристики', "Specifications")}</caption>
              <thead><tr><th scope="col">{t('Параметр', "Feature")}</th><th scope="col">{t('Значение', "Value")}</th></tr></thead>
              <tbody lang="ru">
                {product.specs.map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}
              </tbody>
            </table>
          </div>
          <ProductReviews key={product.id} product={product} />
        </article>
      ) : (
        <section className="section">
          <h1>{title}</h1>
          <p><a className="button button--primary" href={pageUrl('catalog')}>{t('Каталог', "Catalog")}</a></p>
        </section>
      )}
    </>
  );
}

export function Contacts() {
  const { t } = useLanguage();
  return (
    <>
      <Breadcrumbs current={t('Контакты', "Contacts")} />
      <div className="page-heading"><h1>{t('Контакты', "Contacts")}</h1></div>
      <div className="contacts-grid section">
        <section className="surface contact-panel">
          <h2>{t('Связаться с Corekit', "Contact Corekit")}</h2>
          <address>
            <div><span>{t('Телефон', "Phone")}</span><a href={storeContact.phoneHref}>{storeContact.phone}</a></div>
            <div><span>{t('Электронная почта', "Email")}</span><a href={`mailto:${storeContact.email}`}>{storeContact.email}</a></div>
            <div><span>{t('Город', "City")}</span><strong>{t('Москва', "Moscow")}</strong></div>
            <div><span>{t('Адрес', "Address")}</span><strong>{t(storeContact.address, storeContact.addressEn)}</strong></div>
            <div><span>{t('Режим работы', "Opening hours")}</span><strong>{storeContact.hours}</strong></div>
          </address>
          <a className="button button--outline contact-panel__stores" href={pageUrl('stores')}>{t('Все магазины', 'All stores')}</a>
        </section>
        <section className="surface contact-panel">
          <h2>{t('Заказы', "Orders")}</h2>
          <p>{t('Добавьте технику из каталога, чтобы рассчитать стоимость заказа и доставки.', "Add items from the catalog to calculate your order and delivery total.")}</p>
          <a className="button button--primary" href={pageUrl('catalog')}>{t('Перейти к товарам', "Browse products")}</a>
        </section>
      </div>
    </>
  );
}
