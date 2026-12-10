import { useLanguage } from './language';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Breadcrumbs, ProductImage } from './components';
import { fullName, saveOrder } from './account-data';
import { useAccount } from './account-state';
import { calculateCart } from './cart-calculator';
import { maxCartQuantity, useCart } from './cart-state';
import { formatMoney, formatPrice, pageUrl, phonePattern, productUrl, productsById, storeContact } from './shop';

const checkoutKey = 'corekit.kr5.checkout';

function readCheckout() {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(checkoutKey));
    return {
      delivery: saved?.delivery === 'courier' ? 'courier' : 'pickup',
      promo: typeof saved?.promo === 'string' ? saved.promo.slice(0, 32) : '',
    };
  } catch {
    return { delivery: 'pickup', promo: '' };
  }
}

export function CartPage() {
  const { t } = useLanguage();
  const { quantities, changeQuantity, removeFromCart, completeOrder } = useCart();
  const { account, accountReady } = useAccount();
  const [initialCheckout] = useState(readCheckout);
  const [delivery, setDelivery] = useState(initialCheckout.delivery);
  const [promoDraft, setPromoDraft] = useState(initialCheckout.promo);
  const [promoCode, setPromoCode] = useState(initialCheckout.promo);
  const [calculation, setCalculation] = useState(null);
  const [retry, setRetry] = useState(0);
  const [order, setOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');
  const submissionLock = useRef(false);
  const dialog = useRef(null);
  const items = useMemo(() => [...quantities].map(([id, quantity]) => ({ product: productsById.get(id), quantity })), [quantities]);
  const current = calculation?.items === items && calculation.delivery === delivery && calculation.promoCode === promoCode && calculation.retry === retry
    ? calculation : null;
  const totals = current?.totals;

  useEffect(() => {
    try { window.sessionStorage.setItem(checkoutKey, JSON.stringify({ delivery, promo: promoCode })); } catch {}
  }, [delivery, promoCode]);

  useEffect(() => {
    if (!items.length) return;
    let active = true;
    const lines = items.map(({ product, quantity }) => ({ unitPrice: Math.round(product.price * 100), quantity }));
    calculateCart(lines, delivery, promoCode).then(
      (totals) => { if (active) setCalculation({ totals, items, delivery, promoCode, retry }); },
      () => { if (active) setCalculation({ error: true, items, delivery, promoCode, retry }); },
    );
    return () => { active = false; };
  }, [items, delivery, promoCode, retry]);

  useEffect(() => {
    if (order) dialog.current.showModal();
  }, [order]);

  async function placeOrder(event) {
    event.preventDefault();
    if (!totals || !account || submissionLock.current) return;
    const form = new FormData(event.currentTarget);
    const contact = {
      name: form.get('name').trim(),
      email: form.get('email').trim(),
      phone: form.get('phone').trim(),
      address: delivery === 'courier' ? form.get('address').trim() : '',
    };
    submissionLock.current = true;
    setSubmitting(true);
    setOrderError('');
    const id = crypto.randomUUID();
    const order = {
      id, accountId: account.id, number: id.slice(0, 8).toUpperCase(), createdAt: Date.now(),
      contact, delivery, deliveryFee: totals.delivery, discount: totals.discount,
      promoCode: totals.discount ? promoCode : '',
      total: totals.total, quantity: totals.quantity,
      lines: items.map(({ product, quantity }, index) => ({
        productId: product.id, name: product.name, quantity, total: totals.lineTotals[index],
      })),
    };
    try {
      await saveOrder(order);
      completeOrder(quantities);
      setOrder(order);
      setPromoCode('');
      setPromoDraft('');
    } catch {
      setOrderError('Не удалось сохранить заказ. Попробуйте ещё раз.');
    } finally {
      submissionLock.current = false;
      setSubmitting(false);
    }
  }

  function applyPromo() {
    setPromoCode(promoDraft.trim().toUpperCase());
  }

  return (
    <>
      <Breadcrumbs current={t('Корзина', "Cart")} />
      <div className="page-heading"><h1>{t('Корзина', "Cart")}</h1></div>
      {items.length === 0 ? (
        <div className="section">
          <div className="surface empty-state favorites-empty">
            <p>{t('В корзине пока нет товаров.', "Your cart is empty.")}</p>
            <a className="button button--primary" href={pageUrl('catalog')}>{t('Перейти к товарам', "Browse products")}</a>
          </div>
        </div>
      ) : (
        <div className="cart-layout section">
          <section aria-label={t('Товары в корзине', "Items in your cart")}>
            <ul className="cart-items">
              {items.map(({ product, quantity }, index) => (
                <li className="cart-item surface" key={product.id}>
                  <a className="cart-item__image" href={productUrl(product)} aria-label={product.giftValue ? undefined : product.name}>
                    <ProductImage product={product} decorative />
                  </a>
                  <div className="cart-item__info">
                    <h2><a href={productUrl(product)}>{product.name}</a></h2>
                    <p>{formatPrice(product.price)} {t('за шт.', 'each')}</p>
                    <button className="cart-remove" type="button" disabled={submitting} onClick={() => removeFromCart(product.id)}
                      aria-label={t(`Удалить из корзины: ${product.name}`, `Remove from cart: ${product.name}`)}>{t('Удалить', "Remove")}</button>
                  </div>
                  <div className="cart-item__controls">
                    <div className="cart-quantity">
                      <button type="button" aria-label={t(`Уменьшить количество: ${product.name}`, `Decrease quantity: ${product.name}`)}
                        disabled={quantity <= 1 || submitting} onClick={() => changeQuantity(product.id, -1)}>−</button>
                      <output aria-label={t(`Количество: ${product.name}`, `Quantity: ${product.name}`)}>{quantity}</output>
                      <button type="button" aria-label={t(`Увеличить количество: ${product.name}`, `Increase quantity: ${product.name}`)}
                        disabled={quantity >= maxCartQuantity || submitting} onClick={() => changeQuantity(product.id, 1)}>+</button>
                    </div>
                    {totals && <strong>{formatMoney(totals.lineTotals[index])}</strong>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <form className="cart-checkout surface" key={account?.id} onSubmit={placeOrder}>
            <h2>{t('Оформление заказа', "Checkout")}</h2>
            <div className="field">
              <label htmlFor="cart-delivery">{t('Способ получения', "Delivery method")}</label>
              <select id="cart-delivery" value={delivery} disabled={submitting} onChange={(event) => setDelivery(event.target.value)}>
                <option value="pickup">{t('Самовывоз', "Pickup")}</option>
                <option value="courier">{t('Доставка по Москве', "Delivery in Moscow")}</option>
              </select>
            </div>
            {delivery === 'pickup' ? <p className="cart-hint">{t(storeContact.address, storeContact.addressEn)}</p> : (
              <>
                {totals && <p className="cart-hint">{t('Доставка', 'Delivery')} {formatMoney(totals.courierFee)}, {t('бесплатно от', 'free from')} {formatMoney(totals.freeDeliveryFrom)}.</p>}
                {account && <div className="field">
                  <label htmlFor="cart-address">{t('Адрес доставки', "Delivery address")}</label>
                  <input id="cart-address" name="address" autoComplete="street-address" required maxLength={200}
                    defaultValue={account.address} pattern={String.raw`.*\S.*`} />
                </div>}
              </>
            )}
            {account && (
              <>
                <div className="field">
                  <label htmlFor="cart-name">{t('Имя', "Name")}</label>
                  <input id="cart-name" name="name" autoComplete="name" defaultValue={fullName(account)} required maxLength={212} pattern={String.raw`.*\S.*`} />
                </div>
                <div className="field">
                  <label htmlFor="cart-email">{t('Электронная почта', "Email")}</label>
                  <input id="cart-email" name="email" type="email" autoComplete="email" defaultValue={account.email} required maxLength={160} />
                </div>
                <div className="field">
                  <label htmlFor="cart-phone">{t('Телефон', "Phone")}</label>
                  <input id="cart-phone" name="phone" type="tel" autoComplete="tel" required defaultValue={account.phone}
                    pattern={phonePattern} title={t('Введите номер телефона, например +7 999 123-45-67', "Enter a phone number, for example +7 999 123-45-67")} />
                </div>
              </>
            )}
            <div className="field">
              <label htmlFor="cart-promo">{t('Промокод', "Promo code")}</label>
              <div className="cart-promo">
                <input id="cart-promo" value={promoDraft} onChange={(event) => setPromoDraft(event.target.value)}
                  maxLength={32} placeholder={t('Введите код', "Enter a code")} autoComplete="off" disabled={submitting}
                  onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); applyPromo(); } }} />
                <button className="button button--outline" type="button" disabled={submitting} onClick={applyPromo}>{t('Применить', "Apply")}</button>
              </div>
              {promoCode && totals && (
                <p role="status" className={totals.promoError ? 'feature-error' : 'feature-hint'}>
                  {totals.promoError ? t(totals.promoError, 'This promo code could not be applied.') : t(`Промокод ${promoCode} применён.`, `Promo code ${promoCode} applied.`)}
                </p>
              )}
            </div>
            <div className="cart-summary" aria-live="polite">
              {totals ? (
                <dl>
                  <div><dt>{t('Товары', 'Items')} ({totals.quantity})</dt><dd>{formatMoney(totals.subtotal)}</dd></div>
                  {totals.discount > 0 && <div className="cart-summary__discount"><dt>{t('Скидка', "Discount")}</dt><dd>−{formatMoney(totals.discount)}</dd></div>}
                  <div><dt>{t('Доставка', "Delivery")}</dt><dd>{totals.delivery ? formatMoney(totals.delivery) : t('Бесплатно', 'Free')}</dd></div>
                  <div className="cart-summary__total"><dt>{t('Итого', "Total")}</dt><dd>{formatMoney(totals.total)}</dd></div>
                </dl>
              ) : <p>{current?.error ? t('Не удалось рассчитать стоимость.', 'Could not calculate the total.') : t('Рассчитываем стоимость…', 'Calculating total…')}</p>}
            </div>
            {current?.error && <button className="button button--outline" type="button" onClick={() => setRetry(retry + 1)}>{t('Повторить расчёт', "Try again")}</button>}
            {orderError && <p role="alert" className="feature-error">{t(orderError, 'Could not save your order. Please try again.')}</p>}
            {account ? <button className="button button--primary" type="submit" disabled={!totals || submitting}>{t('Оформить заказ', "Place order")}</button>
              : accountReady && <a className="button button--primary" href={pageUrl('account', { next: pageUrl('cart') })}>{t('Войти, чтобы оформить заказ', "Sign in to check out")}</a>}
          </form>
        </div>
      )}
      <dialog className="order-dialog" ref={dialog} aria-labelledby="cart-confirmation-title"
        aria-describedby="cart-confirmation-message" onClose={() => setOrder(null)}>
        {order && (
          <>
            <div className="order-dialog__status" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m5 12 4 4L19 6" />
              </svg>
            </div>
            <h2 id="cart-confirmation-title">{t('Заказ оформлен', 'Order placed')}</h2>
            <p className="order-dialog__thanks">{t('Спасибо за покупку!', 'Thank you for your purchase!')}</p>
            <p id="cart-confirmation-message">{t('Детали заказа можно посмотреть в личном кабинете в разделе «История заказов».',
              'You can find the order details under Order history in your account.')}</p>
            <dl className="order-dialog__details">
              <div><dt>{t('Номер заказа', 'Order number')}</dt><dd>№ {order.number}</dd></div>
              <div><dt>{t('Количество товаров', 'Items')}</dt><dd>{order.quantity}</dd></div>
              <div><dt>{t('Способ получения', 'Delivery method')}</dt>
                <dd>{order.delivery === 'courier' ? t('Доставка', 'Delivery') : t('Самовывоз', 'Pickup')}</dd></div>
              <div className="order-dialog__total"><dt>{t('Итого', 'Total')}</dt><dd>{formatMoney(order.total)}</dd></div>
            </dl>
            <form method="dialog" className="order-dialog__actions">
              <a className="button button--primary" href={`${pageUrl('account')}#orders`}>{t('История заказов', "Order history")}</a>
              <a className="button button--outline" href={pageUrl('catalog')}>{t('Продолжить покупки', 'Continue shopping')}</a>
              <button className="button button--quiet order-dialog__close" type="submit" autoFocus
                aria-label={t('Закрыть', 'Close')}><span aria-hidden="true">×</span></button>
            </form>
          </>
        )}
      </dialog>
    </>
  );
}
