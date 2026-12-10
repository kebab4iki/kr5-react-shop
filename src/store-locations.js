import { storeContact } from './shop';

const locations = [
  ['afimall', 'Афимолл Сити', 'Afimall City', 'Пресненская набережная, д. 2', '2 Presnenskaya Embankment', 55.749162, 37.539742],
  ['kapitoliy-sevastopolskiy', 'Капитолий', 'Kapitoliy', 'Севастопольский проспект, д. 11Е', '11E Sevastopolsky Avenue', 55.688395, 37.604759],
  ['gorbushkin-dvor', 'Горбушкин двор', 'Gorbushkin Dvor', 'Багратионовский проезд, д. 7, корп. 3', '7 Bagrationovsky Passage, building 3', 55.742304, 37.502456],
  ['cheryomushki', 'Черёмушки', 'Cheryomushki', 'ул. Профсоюзная, д. 56', '56 Profsoyuznaya Street', 55.670123, 37.552543],
  ['columbus', 'Columbus', 'Columbus', 'ул. Кировоградская, д. 13А', '13A Kirovogradskaya Street', 55.612147, 37.606999],
  ['kapitoliy-vernadskogo', 'Капитолий', 'Kapitoliy', 'проспект Вернадского, д. 6', '6 Vernadsky Avenue', 55.691963, 37.527965],
  ['salaris', 'Саларис', 'Salaris', 'Киевское шоссе, 23-й км, д. 1', '1 Kievskoye Highway, 23rd km', 55.623788, 37.422026],
  ['butovo-mall', 'Бутово Молл', 'Butovo Mall', 'Чечёрский проезд, д. 51', '51 Chechyorsky Passage', 55.524431, 37.517779],
  ['europolis', 'Европолис', 'Europolis', 'проспект Мира, д. 211, корп. 2', '211 Mira Avenue, building 2', 55.845855, 37.662093],
];

export const stores = locations.map(([id, name, englishName, address, englishAddress, latitude, longitude]) => ({
  id, latitude, longitude,
  name: `ТЦ «${name}»`, englishName: `${englishName} Shopping Center`,
  address: `г. Москва, ${address}`, englishAddress: `${englishAddress}, Moscow`,
  hours: id === 'afimall' ? storeContact.hours : '',
}));

export function normalizeLocationSearch(value) {
  return value.toLowerCase().replaceAll('ё', 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function mapPoint({ longitude, latitude }) {
  return `${longitude},${latitude}`;
}

export function yandexMapUrl({ activeStore, visibleStores, language, wide }) {
  const url = new URL('https://yandex.ru/map-widget/v1/');
  url.searchParams.set('lang', language === 'en' ? 'en_RU' : 'ru_RU');
  url.searchParams.set('ll', activeStore ? mapPoint(activeStore) : '37.55,55.67');
  url.searchParams.set('z', activeStore ? '16' : wide ? '10' : '9');
  const points = activeStore ? [activeStore] : visibleStores;
  if (points.length) url.searchParams.set('pt', points.map(mapPoint).join('~'));
  return url.href;
}

export function yandexDirectionsUrl(store) {
  const url = new URL('https://yandex.ru/maps/');
  url.searchParams.set('rtext', `~${store.latitude},${store.longitude}`);
  return url.href;
}

export function distanceToStore({ latitude, longitude }, store) {
  const radians = (degrees) => degrees * Math.PI / 180;
  const latitudeOffset = radians(store.latitude - latitude);
  const longitudeOffset = radians(store.longitude - longitude);
  const a = Math.sin(latitudeOffset / 2) ** 2
    + Math.cos(radians(latitude)) * Math.cos(radians(store.latitude)) * Math.sin(longitudeOffset / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, a)));
}
