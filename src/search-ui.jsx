import { useMemo, useState } from 'react';
import { useLanguage } from './language';
import { searchQuery, searchSite } from './site-search';
import { formatPrice, pageUrl } from './shop';

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" strokeLinecap="round" />
    </svg>
  );
}

function ResultLink({ result }) {
  const { t, categoryLabel } = useLanguage();
  const labels = {
    page: t('Страница', 'Page'),
    category: t('Категория', 'Category'),
    product: result.product && categoryLabel(result.product.categoryId, result.product.category),
  };
  return (
    <a className="search-result" href={result.href}>
      <span className="search-result__copy">
        <small>{labels[result.type]}</small>
        <strong>{t(result.title, result.englishTitle)}</strong>
      </span>
      {result.product && <span className="search-result__price">{formatPrice(result.product.price)}</span>}
    </a>
  );
}

export function SiteSearch({ initialQuery }) {
  const { t } = useLanguage();
  const [value, setValue] = useState(initialQuery);
  const [focused, setFocused] = useState(false);
  const query = searchQuery(value);
  const suggestions = useMemo(() => query.length < 2 ? [] : searchSite(query).slice(0, 5), [query]);
  const open = focused && query.length >= 2;
  const label = t('Поиск по сайту', 'Search the site');
  return (
    <form className="site-search" role="search" aria-label={label} action={pageUrl('search')} method="get"
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        event.preventDefault();
        event.currentTarget.elements.q.focus();
        setFocused(false);
      }}
      onSubmit={(event) => { if (!query) event.preventDefault(); }}>
      <div className="site-search__field">
        <input name="q" type="search" autoComplete="off" maxLength={100} aria-label={label}
          placeholder={t('Поиск по сайту', 'Search the site')} value={value}
          onChange={(event) => { setValue(event.target.value); setFocused(true); }} />
        <button type="submit" aria-label={t('Найти', 'Search')}><SearchIcon /></button>
      </div>
      {open && (
        <div className="site-search__suggestions">
          {suggestions.length > 0 ? (
            <ul>{suggestions.map((result) => <li key={result.href}><ResultLink result={result} /></li>)}</ul>
          ) : <p className="site-search__empty" role="status">{t('Совпадений пока нет', 'No matches yet')}</p>}
          <a className="site-search__all" href={pageUrl('search', { q: query })}>{t('Все результаты', 'All results')}</a>
        </div>
      )}
    </form>
  );
}

export function SearchPage({ query }) {
  const { t } = useLanguage();
  const phrase = searchQuery(query.get('q'));
  const results = useMemo(() => searchSite(phrase), [phrase]);
  const [limit, setLimit] = useState(16);
  return (
    <>
      <div className="page-heading">
        <h1>{t('Поиск по сайту', 'Search the site')}</h1>
        {phrase && <p>{t(`По запросу «${phrase}» найдено: ${results.length}`, `${results.length} results for “${phrase}”`)}</p>}
      </div>
      <div className="section search-results">
        {results.length ? (
          <ul className="search-results__list">
            {results.slice(0, limit).map((result) => <li className="surface" key={result.href}><ResultLink result={result} /></li>)}
          </ul>
        ) : (
          <p className="surface empty-state">
            {phrase
              ? t('Ничего не найдено. Попробуйте другое название, модель или раздел.', 'No matches. Try a different name, model or section.')
              : t('Введите название товара, категории или страницы в поиске сверху.', 'Enter a product, category or page in the search bar above.')}
          </p>
        )}
        {results.length > limit && (
          <button className="button button--outline" type="button" onClick={() => setLimit(limit + 16)}>
            {t('Показать ещё', 'Show more')}
          </button>
        )}
      </div>
    </>
  );
}
