import { catalogProducts, categories, categoriesById, findCategory } from './catalog-data';
import { productsById } from './shop';

export const siteUrl = 'https://kebab4iki.github.io/kr5-react-shop/';
const absoluteUrl = (path) => new URL(path, siteUrl).href;
const image = (filename) => absoluteUrl(`images/${filename}`);
const defaultImage = image('iphone-lineup-studio-1280.webp');

const pageDetails = {
  index: ['Corekit — каталог электроники и техники', 'Corekit — магазин электроники и техники. Сравните смартфоны, ноутбуки, игровые консоли и технику для дома.'],
  catalog: ['Каталог техники и цены — Corekit', 'Каталог Corekit с ценами и характеристиками. Подберите смартфон, ноутбук, консоль или технику для дома по категории, бренду и стоимости.'],
  about: ['О нас — Corekit', 'Corekit — магазин техники для работы, учёбы и дома. Посмотрите, что есть в каталоге, где находится магазин и как с нами связаться.'],
  contacts: ['Контакты и адрес — Corekit', 'Адрес Corekit: Москва, Пресненская набережная, 2, ТРЦ Афимолл Сити, 3 этаж. Режим работы с 10:00 до 22:00.'],
  stores: ['Магазины и пункты выдачи в Москве — Corekit', 'Адреса магазинов Corekit в Москве. Найдите торговый центр на карте и постройте маршрут.'],
  favorites: ['Избранное — Corekit', 'Товары Corekit, сохранённые в избранном.'],
  cart: ['Корзина — Corekit', 'Корзина Corekit с расчётом стоимости товаров и доставки.'],
  account: ['Личный кабинет — Corekit', 'Профиль покупателя и история заказов в Corekit.'],
  compare: ['Сравнение товаров — Corekit', 'Сравнение цен и характеристик товаров в каталоге Corekit.'],
  search: ['Поиск по сайту — Corekit', 'Поиск по товарам, категориям и страницам магазина Corekit.'],
  product: ['Карточка товара — Corekit', 'Фотографии, цена и характеристики товара из каталога Corekit.'],
  category: ['Категория каталога — Corekit', 'Товары выбранной категории Corekit с фотографиями, ценами и характеристиками.'],
};

function breadcrumbs(links) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [['Главная', siteUrl], ...links].map(([name, item], index) => ({
      '@type': 'ListItem', position: index + 1, name, item,
    })),
  };
}

function productDetails(product, canonical) {
  const [, value] = product.specs.find(([, spec]) => !product.summary.toLowerCase().includes(String(spec).toLowerCase())) ?? [];
  const description = `${product.name}. ${product.summary}${value ? ` · ${value}` : ''}. Фото, характеристики и цена в каталоге Corekit.`;
  const category = categoriesById.get(product.categoryId);
  const productImages = [product.image, ...(product.gallery ?? [])].filter(Boolean).map(({ filename }) => image(filename));
  const data = {
    '@type': 'Product',
    name: product.name,
    description: product.description,
    sku: product.id,
    ...(productImages.length && { image: productImages }),
    ...(product.brand && { brand: { '@type': 'Brand', name: product.brand } }),
    ...(Number.isFinite(product.price) && {
      offers: { '@type': 'Offer', url: canonical, price: product.price, priceCurrency: 'RUB' },
    }),
  };
  return {
    title: `${product.name} — цена и характеристики | Corekit`,
    description,
    image: productImages[0] ?? defaultImage,
    structured: [
      data,
      breadcrumbs([['Каталог', absoluteUrl('catalog.html')], ...(category
        ? [[category.name, absoluteUrl(`category-${category.id}.html`)]] : []), [product.name, canonical]]),
    ],
  };
}

export function getSeo(entry, query = new URLSearchParams()) {
  const [title, description] = pageDetails[entry];
  const defaults = { title, description, image: defaultImage, index: false };
  if (entry === 'product') {
    const product = productsById.get(query.get('id'));
    if (!product) return defaults;
    const canonical = absoluteUrl(`product-${product.id}.html`);
    return { ...defaults, ...productDetails(product, canonical), canonical, index: true };
  }
  if (entry === 'category') {
    const category = findCategory(query.get('category') ?? query.get('id'));
    if (!category?.id) return defaults;
    const canonical = absoluteUrl(`category-${category.id}.html`);
    return {
      ...defaults, index: true, canonical,
      title: `${category.name} — каталог и цены | Corekit`,
      description: `${category.name} в каталоге Corekit. Сравните модели по характеристикам и ценам, посмотрите фотографии и добавьте выбранный товар в корзину.`,
      structured: [breadcrumbs([['Каталог', absoluteUrl('catalog.html')], [category.name, canonical]])],
    };
  }
  if (['cart', 'favorites', 'account', 'compare', 'search'].includes(entry)) return defaults;
  const canonical = entry === 'index' ? siteUrl : absoluteUrl(`${entry}.html`);
  const structured = entry === 'index'
    ? [{ '@type': 'WebSite', name: 'Corekit', url: siteUrl, inLanguage: 'ru' }]
    : [breadcrumbs([[{ catalog: 'Каталог', contacts: 'Контакты', stores: 'Магазины', about: 'О нас' }[entry], canonical]])];
  return { ...defaults, index: true, canonical, structured };
}

export function seoPages() {
  return [
    ...['index', 'catalog', 'about', 'contacts', 'stores', 'favorites', 'cart', 'account', 'compare', 'search'].map((entry) => ({
      entry, filename: `${entry}.html`, query: new URLSearchParams(),
    })),
    ...[...categories.map(({ id }) => ['category', id]), ...catalogProducts.map(({ id }) => ['product', id])].map(([entry, id]) => ({
      entry, filename: `${entry}-${id}.html`, query: new URLSearchParams({ id }),
    })),
  ];
}
