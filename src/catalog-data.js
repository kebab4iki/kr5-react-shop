import inventory from './catalog-products.json';
import { iphone18Products } from './iphone-18-pro';
import { gamesAndGiftsId, newCatalogProducts } from './new-catalog-products';

export const categories = [
  { id: 'phones', name: 'Смартфоны и планшеты' },
  { id: 'laptops', name: 'Ноутбуки' },
  { id: 'monitors', name: 'Мониторы' },
  { id: 'watches', name: 'Смарт-часы' },
  { id: 'headphones', name: 'Наушники' },
  { id: 'speakers', name: 'Колонки' },
  { id: 'peripherals', name: 'Компьютерная периферия' },
  { id: 'gaming', name: 'Игровые аксессуары' },
  { id: 'storage', name: 'Накопители' },
  { id: 'power', name: 'Зарядки и питание' },
  { id: 'network', name: 'Сетевое оборудование' },
  { id: 'printers', name: 'Принтеры' },
  { id: gamesAndGiftsId, name: 'Игры и подарочные карты' },
  { id: 'consoles', name: 'Консоли' },
  { id: 'coffee-machines', name: 'Кофемашины' },
  { id: 'mini-ovens', name: 'Мини-печи' },
];

export const categoriesById = new Map(categories.map((category) => [category.id, category]));

const hitIds = [
  'iphone-18-pro', 'apple-iphone-15-blue', 'apple-airpods-pro-2-lightning', 'sony-dualsense-white', 'logitech-g502-hero',
  'jbl-flip-6', 'apple-macbook-air-m2', 'aoc-24g2sp', 'samsung-t7-shield-1tb', 'tp-link-archer-ax55',
];
const newIds = [
  'iphone-18-pro', 'apple-iphone-17-pro-max-orange', 'samsung-galaxy-s25-ultra-silverblue', 'apple-watch-series-10-42',
  'asus-vivobook-x1504va-bq5738', 'apple-iphone-17-lavender', 'apple-iphone-16e-black', 'samsung-galaxy-watch7-44',
  'apple-macbook-air-m3', 'jbl-go-4',
];

const assortment = [...iphone18Products, ...inventory, ...newCatalogProducts];
const groupsById = new Map(assortment.map(({ id, colorGroup }) => [id, colorGroup ?? id]));
const hitGroups = new Set(hitIds.map((id) => groupsById.get(id)));
const newGroups = new Set(newIds.map((id) => groupsById.get(id)));

export const catalogProducts = assortment.map((product) => {
  const group = groupsById.get(product.id);
  return {
    ...product,
    category: categoriesById.get(product.categoryId).name,
    isHit: hitGroups.has(group),
    isNew: newGroups.has(group),
  };
});

const catalogById = new Map(catalogProducts.map((product) => [product.id, product]));
export const popular = hitIds.map((id) => catalogById.get(id));
export const newArrivals = newIds.map((id) => catalogById.get(id));
export const featuredPhone = catalogById.get('iphone-18-pro');

export function productVariants(product) {
  if (product.edition) {
    return {
      label: 'Издание',
      options: catalogProducts.filter(({ edition }) => edition?.group === product.edition.group),
    };
  }
  return {
    label: 'Цвет',
    options: product.colorGroup ? catalogProducts.filter(({ colorGroup }) => colorGroup === product.colorGroup) : [],
  };
}

export function findCategory(value) {
  return categoriesById.get(value)
    ?? categories.find(({ name }) => name === value);
}
