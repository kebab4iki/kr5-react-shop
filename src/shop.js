import { catalogProducts } from './catalog-data';

export const productsById = new Map(catalogProducts.map((product) => [product.id, product]));

const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'RUB', maximumFractionDigits: 0,
});

export function formatPrice(amount) {
  return amount == null ? 'Цена по запросу' : rubles.format(amount);
}

const rublesWithKopecks = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', minimumFractionDigits: 0 });

export function formatMoney(kopecks) {
  return rublesWithKopecks.format(kopecks / 100);
}

export const storeContact = {
  address: 'Пресненская наб., 2, ТРЦ Афимолл Сити, этаж 3',
  addressEn: '2 Presnenskaya Embankment, Afimall City, level 3',
  hours: '10:00–22:00',
  phone: '+7(999) 916 45 50',
  phoneHref: 'tel:+79999164550',
  email: 'corekitmarket@gmail.com',
};

export const phonePattern = String.raw`\+?[0-9][0-9\(\) \-]{6,19}`;

export function assetUrl(path) {
  return `${import.meta.env.BASE_URL}${path}`;
}

export function imageUrl(filename) {
  return assetUrl(`images/${filename}`);
}

export function pageUrl(page, params) {
  const query = new URLSearchParams(params);
  if (page === 'index' && !query.size) return './';
  const id = query.get('id');
  if ((page === 'product' || page === 'category') && query.size === 1 && /^[a-z0-9-]+$/.test(id ?? '')) {
    return `${page}-${id}.html`;
  }
  return `${page}.html${query.size ? `?${query}` : ''}`;
}

export function productUrl(product) {
  return pageUrl('product', { id: product.id });
}

export function categoryUrl(id) {
  return pageUrl('category', { id });
}
