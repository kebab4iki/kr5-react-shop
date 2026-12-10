import { useState } from 'react';
import { Breadcrumbs, ProductImage } from './components';
import { useCompare } from './compare-state';
import { formatPrice, pageUrl, productUrl } from './shop';

export function ComparePage() {
  const { selection, toggle, clear, message } = useCompare();
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const specs = selection.map((product) => new Map(product.specs));
  const labels = [...new Set(specs.flatMap((entries) => [...entries.keys()]))];
  const rows = [
    { label: 'Цена', values: selection.map(({ price }) => formatPrice(price)) },
    ...labels.map((label) => ({ label, values: specs.map((entries) => entries.get(label) ?? '—') })),
  ].map((row) => ({ ...row, differs: new Set(row.values).size > 1 }))
    .filter((row) => !differencesOnly || selection.length < 2 || row.differs);

  return (
    <>
      <Breadcrumbs current="Сравнение товаров" links={[[pageUrl('catalog'), 'Каталог']]} />
      <div className="page-heading"><h1>Сравнение товаров</h1></div>
      <section className="section compare-page" aria-label="Таблица сравнения">
        {selection.length === 0 ? (
          <div className="surface empty-state favorites-empty">
            <p>Выберите до трёх товаров одной категории, чтобы посмотреть характеристики рядом.</p>
            <a className="button button--primary" href={pageUrl('catalog')}>Перейти в каталог</a>
          </div>
        ) : (
          <>
            <div className="compare-toolbar">
              <label><input type="checkbox" checked={differencesOnly} disabled={selection.length < 2}
                onChange={(event) => setDifferencesOnly(event.target.checked)} /> Только различия</label>
              <a href={pageUrl('catalog', { category: selection[0].categoryId })}>Добавить товары</a>
              <button className="button button--outline" type="button" onClick={clear}>Очистить список</button>
            </div>
            {selection.length === 1 && <p className="feature-hint">Добавьте ещё один товар, чтобы сравнить характеристики.</p>}
            <div className="compare-scroll surface" tabIndex={0} role="region" aria-label="Характеристики выбранных товаров">
              <table className="compare-table" style={{ '--comparison-count': selection.length }}>
                <thead><tr>
                  <th scope="col">Характеристика</th>
                  {selection.map((product) => (
                    <th scope="col" key={product.id}>
                      <div className="compare-table__product">
                        <div className="compare-table__image"><ProductImage product={product} decorative /></div>
                        <a href={productUrl(product)}>{product.name}</a>
                        <button className="compare-remove" type="button" aria-label={`Убрать из сравнения: ${product.name}`}
                          onClick={() => toggle(product)}>Убрать</button>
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
                  {rows.length === 0 && <tr><td colSpan={selection.length + 1}>Характеристики совпадают.</td></tr>}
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
