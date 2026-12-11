import { catalogProducts, categories } from './catalog-data';
import { englishCategories } from './language';
import { categoryUrl, pageUrl, productUrl } from './shop';
import { stores } from './store-locations';

const pages = [
  ['index', 'Главная', 'Home', 'corekit магазин главная страница storefront'],
  ['catalog', 'Каталог', 'Catalog', 'все товары ассортимент all products shop'],
  ['about', 'О нас', 'About us', 'магазин corekit о компании about store'],
  ['contacts', 'Контакты', 'Contacts', 'телефон почта режим работы phone email hours'],
  ['stores', 'Магазины', 'Stores', 'наши магазины адреса пункты выдачи москва магазины на карте филиалы our stores addresses pickup points moscow map'],
  ['favorites', 'Избранное', 'Favorites', 'понравившиеся товары wishlist saved products'],
  ['compare', 'Сравнение', 'Compare', 'сравнить товары сравнение товаров comparison'],
  ['account', 'Личный кабинет', 'Account', 'профиль вход регистрация история заказов login sign in register profile order history'],
  ['cart', 'Корзина', 'Cart', 'оформление заказа доставка промокод checkout delivery promo code basket'],
  ['index', 'Отзывы о магазине', 'Store reviews', 'отзывы рейтинг оценки reviews rating', 'reviews'],
  ['index', 'Частые вопросы', 'Frequently asked questions', 'faq помощь доставка гарантия самовывоз help warranty pickup', 'faq'],
];

export function searchQuery(value) {
  return (value ?? '').trim().slice(0, 100);
}

function normalize(value) {
  return value.toLowerCase().replaceAll('ё', 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

const entries = [
  ...pages.map(([id, title, englishTitle, keywords, hash]) => ({
    type: 'page', title, englishTitle, keywords, href: pageUrl(id) + (hash ? `#${hash}` : ''),
  })),
  ...stores.map((store) => ({
    type: 'page', title: store.name, englishTitle: store.englishName,
    keywords: `${store.address} ${store.englishAddress}`, href: pageUrl('stores', { store: store.id }),
  })),
  ...categories.map(({ id, name }) => ({
    type: 'category', title: name, englishTitle: englishCategories[id], keywords: id, href: categoryUrl(id),
  })),
  ...catalogProducts.map((product) => ({
    type: 'product', title: product.name, englishTitle: product.name, href: productUrl(product), product,
    keywords: [product.id, product.brand, product.category, englishCategories[product.categoryId], product.summary,
      product.description, ...product.specs.flat()].join(' '),
  })),
].map((entry) => {
  const names = [entry.title, entry.englishTitle].map(normalize);
  const namesText = names.join(' ');
  const index = `${namesText} ${normalize(entry.keywords)}`;
  return { entry, names, namesText, index };
});

export function searchSite(query) {
  const phrase = normalize(query);
  if (!phrase) return [];
  const words = phrase.split(' ');
  return entries.flatMap(({ entry, names, namesText, index }) => {
    if (!words.every((word) => index.includes(word))) return [];
    const score = names.includes(phrase) ? 4 : names.some((name) => name.startsWith(phrase)) ? 3
      : words.every((word) => namesText.includes(word)) ? 2 : 1;
    return [{ entry, score }];
  }).sort((a, b) => b.score - a.score).map(({ entry }) => entry);
}
