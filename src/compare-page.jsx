import { useLanguage } from './language';
import { useState } from 'react';
import { Breadcrumbs, ProductImage } from './components';
import { useCompare } from './compare-state';
import { formatPrice, pageUrl, productUrl } from './shop';

export function ComparePage() {
  const { t } = useLanguage();
  const { selection, toggle, clear, message } = useCompare();
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const specs = selection.map((product) => new Map(product.specs));
  const labels = [...new Set(specs.flatMap((entries) => [...entries.keys()]))];
  const rows = [
    { label: t('Цена', 'Price'), values: selection.map(({ price }) => formatPrice(price)) },
    ...labels.map((label) => ({ label, values: specs.map((entries) => entries.get(label) ?? '—') })),
  ].map((row) => ({ ...row, differs: new Set(row.values).size > 1 }))
    .filter((row) => !differencesOnly || selection.length < 2 || row.differs);

  return (
    <>
      <Breadcrumbs current={t('Сравнение товаров', "Compare products")} links={[[pageUrl('catalog'), t('Каталог', 'Catalog')]]} />
      <div className="page-heading"><h1>{t('Сравнение товаров', "Compare products")}</h1></div>
      <section className="section compare-page" aria-label={t('Таблица сравнения', "Comparison table")}>
        {selection.length === 0 ? (
          <div className="surface empty-state favorites-empty">
            <p>{t('Выберите до трёх товаров одной категории, чтобы посмотреть характеристики рядом.', "Choose up to three products from the same category to compare their specifications side by side.")}</p>
            <a className="button button--primary" href={pageUrl('catalog')}>{t('Перейти в каталог', "Browse the catalog")}</a>
          </div>
        ) : (
          <>
            <div className="compare-toolbar">
              <label><input type="checkbox" checked={differencesOnly} disabled={selection.length < 2}
                onChange={(event) => setDifferencesOnly(event.target.checked)} /> {t('Только различия', "Differences only")}</label>
              <a href={pageUrl('catalog', { category: selection[0].categoryId })}>{t('Добавить товары', "Add products")}</a>
              <button className="button button--outline" type="button" onClick={clear}>{t('Очистить список', "Clear list")}</button>
            </div>
            {selection.length === 1 && <p className="feature-hint">{t('Добавьте ещё один товар, чтобы сравнить характеристики.', "Add one more product to compare specifications.")}</p>}
            <div className="compare-scroll surface" tabIndex={0} role="region" aria-label={t('Характеристики выбранных товаров', "Specifications of selected products")}>
              <table className="compare-table" style={{ '--comparison-count': selection.length }}>
                <thead><tr>
                  <th scope="col">{t('Характеристика', "Specification")}</th>
                  {selection.map((product) => (
                    <th scope="col" key={product.id}>
                      <div className="compare-table__product">
                        <div className="compare-table__image"><ProductImage product={product} decorative /></div>
                        <a href={productUrl(product)}>{product.name}</a>
                        <button className="compare-remove" type="button" aria-label={t(`Убрать из сравнения: ${product.name}`, `Remove from comparison: ${product.name}`)}
                          onClick={() => toggle(product)}>{t('Убрать', "Remove")}</button>
                      </div>
                    </th>
                  ))}
                </tr></thead>
                <tbody>
                  {rows.map(({ label, values, differs }) => (
                    <tr className={differs ? 'compare-table__difference' : undefined} key={label}>
                      <th scope="row">{label}</th>
                      {values.map((value, index) => <td key={selection[index].id}>{value}</td>)}
                    </tr>
                  ))}
                  {rows.length === 0 && <tr><td colSpan={selection.length + 1}>{t('Характеристики совпадают.', "The specifications match.")}</td></tr>}
                </tbody>
              </table>
            </div>
          </>
        )}
        <p role="status" className="compare-access__notice">{message}</p>
      </section>
    </>
  );
}
