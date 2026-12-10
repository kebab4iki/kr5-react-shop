import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { useLanguage } from './language';
import { stores } from './store-locations';

export function StoresMap({ activeStore, overviewRevision, onSelect }) {
  const { t, language } = useLanguage();
  const container = useRef(null);
  const [view, setView] = useState(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    let map;
    let resize;

    import('leaflet').then((leaflet) => {
      if (!active) return;
      map = leaflet.map(container.current, { scrollWheelZoom: false, zoomControl: false });
      const bounds = leaflet.latLngBounds(stores.map(({ latitude, longitude }) => [latitude, longitude]));
      map.fitBounds(bounds, { padding: [30, 30], maxZoom: 11, animate: false });
      const zoom = leaflet.control.zoom({ position: 'topright' }).addTo(map);
      leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      const markerIcon = leaflet.divIcon({
        className: 'stores-map__pin',
        iconSize: [27, 35],
        iconAnchor: [13, 33],
      });
      const markers = stores.map((store) => {
        const marker = leaflet.marker([store.latitude, store.longitude], {
          icon: markerIcon, autoPanOnFocus: false, riseOnHover: true,
        }).addTo(map);
        function select() {
          if (!marker.getElement()?.classList.contains('stores-map__pin--active')) onSelect(store.id);
        }
        marker.on('click', select);
        marker.getElement()?.addEventListener('keydown', (event) => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          event.stopPropagation();
          select();
        });
        return { store, marker };
      });
      resize = new ResizeObserver(() => map.invalidateSize({ pan: false }));
      resize.observe(container.current);
      setView({ map, zoom, markers, bounds });
    }).catch(() => {
      if (active) setLoadError(true);
    });

    return () => {
      active = false;
      resize?.disconnect();
      map?.remove();
    };
  }, [onSelect]);

  useEffect(() => {
    if (!view) return;
    const zoomLabels = {
      in: language === 'en' ? 'Zoom in' : 'Приблизить',
      out: language === 'en' ? 'Zoom out' : 'Отдалить',
    };
    for (const [direction, label] of Object.entries(zoomLabels)) {
      const button = view.zoom.getContainer().querySelector(`.leaflet-control-zoom-${direction}`);
      button.title = label;
      button.setAttribute('aria-label', label);
    }
    for (const { store, marker } of view.markers) {
      const name = language === 'en' ? `${store.englishName}, ${store.englishAddress}` : `${store.name}, ${store.address}`;
      const pin = marker.getElement();
      if (pin) {
        pin.title = name;
        pin.setAttribute('aria-label', name);
      }
    }
  }, [language, view]);

  useEffect(() => {
    if (!view) return;
    const { map, markers, bounds } = view;
    const animate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (activeStore) {
      const point = [activeStore.latitude, activeStore.longitude];
      if (animate && map.getZoom() !== undefined) map.flyTo(point, 16, { duration: .65 });
      else map.setView(point, 16, { animate: false });
    } else {
      map.fitBounds(bounds, { padding: [30, 30], maxZoom: 11, animate: false });
    }
    for (const { store, marker } of markers) {
      const selected = store.id === activeStore?.id;
      marker.getElement()?.classList.toggle('stores-map__pin--active', selected);
      marker.setZIndexOffset(selected ? 1000 : 0);
    }
  }, [activeStore, overviewRevision, view]);

  return (
    <div className="stores-map">
      <div className="stores-map__canvas" ref={container} role="region" aria-label="OpenStreetMap" />
      {loadError && <p className="stores-map__error" role="status">{t('Карта не загрузилась. Маршрут доступен в карточке магазина.',
        'The map could not load. Directions are available in the store details.')}</p>}
    </div>
  );
}
