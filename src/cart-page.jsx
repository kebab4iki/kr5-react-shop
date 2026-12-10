import { useEffect, useMemo, useRef, useState } from 'react';
import { Breadcrumbs, ProductImage } from './components';
import { calculateCart } from './cart-calculator';
import { maxCartQuantity, useCart } from './cart-state';
import { formatPrice, pageUrl, productUrl, productsById, storeContact } from './shop';

const rubles = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', minimumFractionDigits: 0 });
const formatMoney = (kopecks) => rubles.format(kopecks / 100);

export function CartPage() {
  const { quantities, changeQuantity, removeFromCart, completeOrder } = useCart();
  const [delivery, setDelivery] = useState('pickup');
  const [calculation, setCalculation] = useState(null);
  const [retry, setRetry] = useState(0);
  const [order, setOrder] = useState(null);
  const dialog = useRef(null);
  const items = useMemo(() => [...quantities].map(([id, quantity]) => ({ product: productsById.get(id), quantity })), [quantities]);
  const current = calculation?.items === items && calculation.delivery === delivery && calculation.retry === retry
    ? calculation : null;
  const totals = current?.totals;

  useEffect(() => {
    if (!items.length) return;
    let active = true;
    const lines = items.map(({ product, quantity }) => ({ unitPrice: Math.round(product.price * 100), quantity }));
    calculateCart(lines, delivery).then(
      (totals) => { if (active) setCalculation({ totals, items, delivery, retry }); },
      () => { if (active) setCalculation({ error: true, items, delivery, retry }); },
    );
    return () => { active = false; };
  }, [items, delivery, retry]);

  useEffect(() => {
    if (order) dialog.current.showModal();
  }, [order]);

  function placeOrder(event) {
    event.preventDefault();
    if (!totals) return;
    const values = new FormData(event.currentTarget);
    const number = crypto.randomUUID().slice(0, 8).toUpperCase();
    setOrder({ number, name: values.get('name').trim(), total: totals.total, quantity: totals.quantity });
    completeOrder(quantities);
  }

  return (
    <>
      <Breadcrumbs current="Корзина" />
      <div className="page-heading"><h1>Корзина</h1></div>
      {items.length === 0 ? (
        <div className="section">
          <div className="surface empty-state favorites-empty">
            <p>В корзине пока нет товаров.</p>
            <a className="button button--primary" href={pageUrl('catalog')}>Перейти к товарам</a>
          </div>
        </div>
      ) : (
        <div className="cart-layout section">
          <section aria-label="Товары в корзине">
            <ul className="cart-items">
              {items.map(({ product, quantity }, index) => (
                <li className="cart-item surface" key={product.id}>
                  <a className="cart-item__image" href={productUrl(product)} aria-label={product.giftValue ? undefined : product.name}>
                    <ProductImage product={product} decorative />
                  </a>
                  <div className="cart-item__info">
                    <h2><a href={productUrl(product)}>{product.name}</a></h2>
                    <p>{formatPrice(product.price)} за шт.</p>
                    <button className="cart-remove" type="button" onClick={() => removeFromCart(product.id)}
                      aria-label={`Удалить из корзины: ${product.name}`}>Удалить</button>
                  </div>
                  <div className="cart-item__controls">
                    <div className="cart-quantity">
                      <button type="button" aria-label={`Уменьшить количество: ${product.name}`}
                        disabled={quantity <= 1} onClick={() => changeQuantity(product.id, -1)}>−</button>
                      <output aria-label={`Количество: ${product.name}`}>{quantity}</output>
                      <button type="button" aria-label={`Увеличить количество: ${product.name}`}
                        disabled={quantity >= maxCartQuantity} onClick={() => changeQuantity(product.id, 1)}>+</button>
                    </div>
                    {totals && <strong>{formatMoney(totals.lineTotals[index])}</strong>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <form className="cart-checkout surface" onSubmit={placeOrder}>
            <h2>Оформление заказа</h2>
            <div className="field">
              <label htmlFor="cart-delivery">Способ получения</label>
              <select id="cart-delivery" value={delivery} onChange={(event) => setDelivery(event.target.value)}>
                <option value="pickup">Самовывоз</option>
                <option value="courier">Доставка по Москве</option>
              </select>
            </div>
            {delivery === 'pickup' ? <p className="cart-hint">{storeContact.address}</p> : (
              <>
                {totals && <p className="cart-hint">Доставка {formatMoney(totals.courierFee)}, бесплатно от {formatMoney(totals.freeDeliveryFrom)}.</p>}
                <div className="field">
                  <label htmlFor="cart-address">Адрес доставки</label>
                  <input id="cart-address" name="address" autoComplete="street-address" required maxLength={200} />
                </div>
              </>
            )}
            <div className="field">
              <label htmlFor="cart-name">Имя</label>
              <input id="cart-name" name="name" autoComplete="name" required maxLength={80} pattern={String.raw`.*\S.*`} />
            </div>
            <div className="field">
              <label htmlFor="cart-email">Электронная почта</label>
              <input id="cart-email" name="email" type="email" autoComplete="email" required maxLength={160} />
            </div>
            <div className="field">
              <label htmlFor="cart-phone">Телефон</label>
              <input id="cart-phone" name="phone" type="tel" autoComplete="tel" required
                pattern={String.raw`\+?[0-9][0-9\(\) \-]{6,19}`} title="Введите номер телефона, например +7 999 123-45-67" />
            </div>
            <div className="cart-summary" aria-live="polite">
              {totals ? (
                <dl>
                  <div><dt>Товары ({totals.quantity})</dt><dd>{formatMoney(totals.subtotal)}</dd></div>
                  <div><dt>Доставка</dt><dd>{totals.delivery ? formatMoney(totals.delivery) : 'Бесплатно'}</dd></div>
                  <div className="cart-summary__total"><dt>Итого</dt><dd>{formatMoney(totals.total)}</dd></div>
                </dl>
              ) : <p>{current?.error ? 'Не удалось рассчитать стоимость.' : 'Рассчитываем стоимость…'}</p>}
            </div>
            {current?.error && <button className="button button--outline" type="button" onClick={() => setRetry(retry + 1)}>Повторить расчёт</button>}
            <button className="button button--primary" type="submit" disabled={!totals}>Оформить заказ</button>
            <p className="cart-hint">Учебный заказ. Оплата и данные покупателя никуда не отправляются.</p>
          </form>
        </div>
      )}
      <dialog className="order-dialog" ref={dialog} aria-labelledby="cart-confirmation-title" onClose={() => setOrder(null)}>
        {order && (
          <>
            <h2 id="cart-confirmation-title">Заказ оформлен</h2>
            <p>{order.name}, учебный заказ № {order.number} оформлен.</p>
            <dl>
              <div><dt>Количество</dt><dd>{order.quantity}</dd></div>
              <div><dt>Итого</dt><dd>{formatMoney(order.total)}</dd></div>
            </dl>
            <form method="dialog"><button className="button button--primary" type="submit" autoFocus>Закрыть</button></form>
          </>
        )}
      </dialog>
    </>
  );
}
