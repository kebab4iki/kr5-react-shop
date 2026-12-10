import { useEffect, useRef, useState } from 'react';
import { Breadcrumbs } from './components';
import { useLanguage } from './language';
import { distanceToStore, normalizeLocationSearch, stores, yandexDirectionsUrl, yandexMapUrl } from './store-locations';

const wideMap = '(min-width: 860px)';

function StoreIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 10v10h15V10M8 20v-5h5v5M3 9l2-5h14l2 5c0 1.6-1.3 2.5-2.6 2.5-1.2 0-2.5-.9-2.5-2.5 0 1.6-1.3 2.5-2.5 2.5S11 10.6 11 9c0 1.6-1.3 2.5-2.5 2.5S6 10.6 6 9c0 1.6-1 2.5-2 2.5C3.2 11.5 3 10.6 3 9Z" />
    </svg>
  );
}

export function StoresPage({ query }) {
  const { language, t } = useLanguage();
  const [filter, setFilter] = useState('');
  const [selectedId, setSelectedId] = useState(query.get('store'));
  const [position, setPosition] = useState(null);
  const [locationStatus, setLocationStatus] = useState('');
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia(wideMap).matches);
  const mapPanel = useRef(null);
  const locationRequest = useRef(0);

  useEffect(() => {
    const media = window.matchMedia(wideMap);
    function resize() { setWide(media.matches); }
    media.addEventListener('change', resize);
    return () => {
      media.removeEventListener('change', resize);
      locationRequest.current += 1;
    };
  }, []);

  const words = normalizeLocationSearch(filter).split(' ');
  const results = stores.filter(({ name, englishName, address, englishAddress }) => {
    const searchText = normalizeLocationSearch(`${name} ${englishName} ${address} ${englishAddress}`);
    return words.every((word) => searchText.includes(word));
  }).map((store) => ({ store, distance: position ? distanceToStore(position, store) : null }));
  if (position) results.sort((a, b) => a.distance - b.distance);

  const visibleStores = results.map(({ store }) => store);
  const activeStore = visibleStores.find(({ id }) => id === selectedId);
  const mapTitle = activeStore ? t(activeStore.name, activeStore.englishName) : t('Магазины на карте', 'Stores on the map');
  const mapUrl = yandexMapUrl({ activeStore, visibleStores, language, wide });

  function showStore(id) {
    setSelectedId(id);
    if (!wide) mapPanel.current.scrollIntoView({ block: 'start' });
  }

  function showAll() {
    locationRequest.current += 1;
    setFilter('');
    setSelectedId(null);
    setPosition(null);
    setLocationStatus('');
  }

  function showNearby() {
    if (!navigator.geolocation) { setLocationStatus('unavailable'); return; }
    const request = ++locationRequest.current;
    setLocationStatus('loading');
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (request !== locationRequest.current) return;
      setPosition(coords);
      setFilter('');
      setSelectedId(stores.reduce((nearest, store) => (
        distanceToStore(coords, store) < distanceToStore(coords, nearest) ? store : nearest
      )).id);
      setLocationStatus('sorted');
    }, () => {
      if (request === locationRequest.current) setLocationStatus('unavailable');
    }, { timeout: 10000 });
  }

  return (
    <>
      <Breadcrumbs current={t('Магазины', 'Stores')} />
      <div className="page-heading stores-heading">
        <h1>{t('Магазины и пункты выдачи в Москве', 'Stores and pickup points in Moscow')}</h1>
      </div>
      <div className="stores-locator surface">
        <section className="stores-locator__sidebar" aria-labelledby="stores-list-title">
          <div className="stores-locator__filters">
            <label className="stores-locator__search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" />
              </svg>
              <input type="search" value={filter} maxLength={100} onChange={(event) => { setFilter(event.target.value); setSelectedId(null); }}
                aria-label={t('Поиск по названию или адресу магазина', 'Search by store name or address')}
                placeholder={t('Название или адрес магазина', 'Store name or address')} />
            </label>
            <div className="stores-locator__list-heading">
              <h2 id="stores-list-title">{t('Магазины', 'Stores')}</h2>
              <p role="status">{t(`Найдено: ${results.length}`, `Found: ${results.length}`)}</p>
            </div>
          </div>
          <div className="stores-locator__list" tabIndex={0} role="region" aria-labelledby="stores-list-title">
            {results.length === 0 ? (
              <p className="stores-locator__empty">{t('Магазины не найдены. Проверьте название или адрес.', 'No stores found. Try another name or address.')}</p>
            ) : (
              <ul>
                {results.map(({ store, distance }) => {
                  const name = t(store.name, store.englishName);
                  const address = t(store.address, store.englishAddress);
                  return (
                    <li key={store.id} className={`store-card${activeStore?.id === store.id ? ' store-card--selected' : ''}`}>
                      <span className="store-card__icon"><StoreIcon /></span>
                      <div className="store-card__body">
                        <h3>{name}</h3>
                        <p>{address}</p>
                        {store.hours && <p className="store-card__detail">{t('Ежедневно', 'Daily')} {store.hours}</p>}
                        {distance !== null && <p className="store-card__detail">
                          {distance.toLocaleString(language, { maximumFractionDigits: 1 })} {t('км по прямой', 'km away')}
                        </p>}
                        <div className="store-card__actions">
                          <button type="button" className="button button--outline" aria-pressed={activeStore?.id === store.id}
                            aria-controls="stores-map" onClick={() => showStore(store.id)}>{t('На карте', 'View on map')}</button>
                          <a href={yandexDirectionsUrl(store)} target="_blank" rel="noopener noreferrer"
                            aria-label={t(`Маршрут до ${name}, ${address}`, `Directions to ${name}, ${address}`)}>{t('Маршрут', 'Directions')} ↗</a>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
        <section id="stores-map" ref={mapPanel} className="stores-locator__map" aria-label={t('Карта магазинов', 'Store map')}>
          <div className="stores-locator__map-bar">
            <p aria-live="polite">{mapTitle}</p>
            <div className="stores-locator__controls">
              <button type="button" className="button button--outline" onClick={showAll}>{t('Все магазины', 'All stores')}</button>
              <button type="button" className="button button--outline" onClick={showNearby} disabled={locationStatus === 'loading'}>
                {t('Рядом со мной', 'Near me')}
              </button>
            </div>
          </div>
          {locationStatus && <p className="stores-locator__location-status" role="status">
            {locationStatus === 'loading' && t('Определяем ваше местоположение…', 'Finding your location…')}
            {locationStatus === 'sorted' && t('Магазины отсортированы по расстоянию', 'Stores sorted by distance')}
            {locationStatus === 'unavailable' && t('Не удалось определить местоположение. Можно выбрать магазин в списке.', 'Location unavailable. Choose a store from the list.')}
          </p>}
          <iframe src={mapUrl} title={t(`Яндекс Карты — ${mapTitle}`, `Yandex Maps — ${mapTitle}`)} loading="lazy"
            allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        </section>
      </div>
    </>
  );
}
