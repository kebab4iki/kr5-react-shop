import { createContext, useContext, useEffect, useState } from 'react';
import { getSeo } from './seo';

const storageKey = 'corekit-language';
const LanguageContext = createContext();

export const englishCategories = {
  phones: 'Phones and tablets',
  laptops: 'Laptops',
  monitors: 'Monitors',
  watches: 'Smartwatches',
  headphones: 'Headphones',
  speakers: 'Speakers',
  peripherals: 'Computer accessories',
  gaming: 'Gaming accessories',
  storage: 'Storage',
  power: 'Chargers and power',
  network: 'Networking',
  printers: 'Printers',
  'games-gifts': 'Games and gift cards',
  consoles: 'Consoles',
  'coffee-machines': 'Coffee machines',
  'mini-ovens': 'Mini ovens',
};

const englishTitles = {
  index: 'Electronics and appliances',
  catalog: 'Catalog',
  about: 'About us',
  contacts: 'Contacts',
  stores: 'Stores and pickup points',
  favorites: 'Favorites',
  cart: 'Cart',
  account: 'Account',
  compare: 'Compare products',
  search: 'Search',
};

export function LanguageProvider({ children, entry, query }) {
  const [language, setLanguage] = useState(() => {
    if (typeof window === 'undefined') return 'ru';
    try {
      return window.localStorage.getItem(storageKey) === 'en' ? 'en' : 'ru';
    } catch {
      return 'ru';
    }
  });
  const english = language === 'en';
  const t = (ru, en) => english ? en : ru;
  const categoryLabel = (categoryId, fallback) => t(fallback, englishCategories[categoryId] ?? fallback);

  useEffect(() => {
    document.documentElement.lang = language;
    const { title } = getSeo(entry, query);
    const separator = title.lastIndexOf(' — ');
    const englishTitle = englishTitles[entry]
      ?? (entry === 'category' ? englishCategories[query.get('id')] : title.slice(0, separator));
    document.title = english && englishTitle ? `${englishTitle} — Corekit` : title;
    try {
      window.localStorage.setItem(storageKey, language);
    } catch {
      // The selected language still applies to the current page.
    }
  }, [entry, language, query]);

  return <LanguageContext.Provider value={{ language, setLanguage, t, categoryLabel }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
