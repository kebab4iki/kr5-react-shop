import { useLanguage } from './language';
import { createContext, useContext, useEffect, useState } from 'react';
import { pageUrl, productsById } from './shop';

const storageKey = 'corekit.kr5.compare';
const CompareContext = createContext(null);

function readSelection() {
  try {
    const ids = JSON.parse(window.localStorage.getItem(storageKey));
    if (!Array.isArray(ids)) return [];
    const products = [...new Set(ids)].map((id) => productsById.get(id)).filter(Boolean);
    return products.filter((product) => product.categoryId === products[0]?.categoryId).slice(0, 3);
  } catch {
    return [];
  }
}

export function CompareProvider({ children }) {
  const [selection, setSelection] = useState(readSelection);
  const [message, setMessage] = useState('');

  useEffect(() => {
    function sync(event) {
      if (event.type === 'pageshow' && !event.persisted) return;
      if (event.type === 'storage' && event.key !== null && event.key !== storageKey) return;
      setSelection(readSelection());
    }
    window.addEventListener('pageshow', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('pageshow', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  function update(products, notice) {
    setSelection(products);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(products.map(({ id }) => id)));
      setMessage(notice);
    } catch {
      setMessage('Сравнение доступно до обновления страницы.');
    }
  }

  function toggle(product) {
    if (selection.some(({ id }) => id === product.id)) {
      update(selection.filter(({ id }) => id !== product.id), 'Товар убран из сравнения.');
    } else if (selection[0] && product.categoryId !== selection[0].categoryId) {
      setMessage('Для сравнения выберите товары одной категории.');
    } else if (selection.length >= 3) {
      setMessage('Можно сравнить до трёх товаров.');
    } else {
      update([...selection, product], 'Товар добавлен к сравнению.');
    }
  }

  return (
    <CompareContext.Provider value={{ selection, message, toggle, clear: () => update([], 'Список сравнения очищен.') }}>
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  return useContext(CompareContext);
}

export function CompareToggle({ product }) {
  const { t } = useLanguage();
  const { selection, toggle } = useCompare();
  return (
    <button className="compare-toggle button button--outline" type="button" aria-label={t(`Сравнить ${product.name}`, `Compare ${product.name}`)}
      aria-pressed={selection.some(({ id }) => id === product.id)} onClick={() => toggle(product)}>
      {t('Сравнить', "Compare")}
    </button>
  );
}

const englishMessages = {
  'Сравнение доступно до обновления страницы.': 'Your comparison is available until the page reloads.',
  'Товар убран из сравнения.': 'Product removed from comparison.',
  'Для сравнения выберите товары одной категории.': 'Choose products in the same category to compare.',
  'Можно сравнить до трёх товаров.': 'You can compare up to three products.',
  'Товар добавлен к сравнению.': 'Product added to comparison.',
  'Список сравнения очищен.': 'Comparison cleared.',
};

export function CompareLink() {
  const { t } = useLanguage();
  const { selection, message } = useCompare();
  return (
    <div className="compare-access">
      <a className="button button--outline" href={pageUrl('compare')}>{t('Сравнение', "Compare")}{selection.length > 0 && ` (${selection.length})`}</a>
      <p role="status" className="compare-access__notice">{t(message, englishMessages[message] ?? message)}</p>
    </div>
  );
}
