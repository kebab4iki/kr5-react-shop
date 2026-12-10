import { useLanguage } from './language';
import { useEffect, useState } from 'react';
import { listOrders } from './account-data';
import { useAccount } from './account-state';
import { Breadcrumbs } from './components';
import { formatMoney, pageUrl, productUrl } from './shop';



const englishErrors = {
  'Введите имя.': 'Enter your name.',
  'Профиль с такой почтой уже есть в этом браузере.': 'An account with this email already exists in this browser.',
  'Неверная почта или пароль.': 'Incorrect email or password.',
};

function AccountForm({ next }) {
  const { t } = useLanguage();
  const { signIn } = useAccount();
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      await signIn(fields, creating);
      if (next) window.location.assign(next);
    } catch (reason) {
      setError(reason.name === 'Error' ? reason.message : 'Не удалось сохранить вход. Проверьте настройки браузера.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="account-form surface">
      <div className="account-switch" role="group" aria-label={t('Вход или регистрация', "Sign in or register")}>
        <button className="button button--outline" type="button" aria-pressed={!creating} disabled={busy}
          onClick={() => { setCreating(false); setError(''); }}>{t('Вход', "Sign in")}</button>
        <button className="button button--outline" type="button" aria-pressed={creating} disabled={busy}
          onClick={() => { setCreating(true); setError(''); }}>{t('Регистрация', "Register")}</button>
      </div>
      <p className="feature-hint">{t('Демонстрационный профиль хранится в этом браузере. Используйте отдельный пароль для Corekit.', "This demo profile is stored in this browser. Use a separate password for Corekit.")}</p>
      <form className="feature-form" key={String(creating)} onSubmit={submit}>
        {creating && (
          <div className="field">
            <label htmlFor="account-name">{t('Имя', "Name")}</label>
            <input id="account-name" name="name" autoComplete="name" required maxLength={70} pattern={String.raw`.*\S.*`} />
          </div>
        )}
        <div className="field">
          <label htmlFor="account-email">{t('Электронная почта', "Email")}</label>
          <input id="account-email" name="email" type="email" autoComplete="username" required maxLength={160} />
        </div>
        <div className="field">
          <label htmlFor="account-password">{t('Пароль', "Password")}</label>
          <input id="account-password" name="password" type="password" autoComplete={creating ? 'new-password' : 'current-password'}
            required minLength={creating ? 8 : undefined} maxLength={128}
            aria-describedby={creating ? 'account-password-hint' : undefined} />
          {creating && <p className="feature-hint" id="account-password-hint">{t('Не менее 8 символов.', "At least 8 characters.")}</p>}
        </div>
        {error && <p className="feature-error" role="alert">{t(error, englishErrors[error] ?? 'Could not sign in. Check your browser settings.')}</p>}
        <button className="button button--primary" type="submit" disabled={busy}>
          {creating ? t('Создать профиль', 'Create an account') : t('Войти', 'Sign in')}
        </button>
      </form>
    </div>
  );
}

function OrderHistory({ accountId }) {
  const { language, t } = useLanguage();
  const dateFormat = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' });
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    listOrders(accountId)
      .then((items) => { if (active) setOrders(items.sort((a, b) => b.createdAt - a.createdAt)); })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [accountId]);

  return (
    <section className="account-orders" id="orders" aria-labelledby="account-orders-title">
      <h2 id="account-orders-title">{t('История заказов', "Order history")}</h2>
      {error && <p role="alert" className="feature-error">{t('Не удалось загрузить заказы.', "Could not load your orders.")}</p>}
      {!error && orders === null && <p role="status">{t('Загружаем заказы…', "Loading orders…")}</p>}
      {orders?.length === 0 && <p className="surface empty-state">{t('Здесь появятся заказы, оформленные из этого профиля.', "Orders placed using this account will appear here.")}</p>}
      {orders?.map((order) => (
        <details className="account-order surface" key={order.id}>
          <summary>
            <span><strong>{t('Заказ №', 'Order #')} {order.number}</strong><time dateTime={new Date(order.createdAt).toISOString()}>{dateFormat.format(order.createdAt)}</time></span>
            <span><strong>{formatMoney(order.total)}</strong><small>{t('Оформлен', "Placed")}</small></span>
          </summary>
          <div className="account-order__body">
            <ul>
              {order.lines.map((line) => (
                <li key={line.productId}>
                  <a href={productUrl({ id: line.productId })}>{line.name}</a>
                  <span>{line.quantity} {t('шт.', '×')} · {formatMoney(line.total)}</span>
                </li>
              ))}
            </ul>
            <p>{order.delivery === 'courier' ? t('Доставка', 'Delivery') : t('Самовывоз', 'Pickup')} · {formatMoney(order.deliveryFee)}</p>
            {order.discount > 0 && <p>{t('Промокод', 'Promo code')} {order.promoCode} · {t('скидка', 'discount')} {formatMoney(order.discount)}</p>}
          </div>
        </details>
      ))}
    </section>
  );
}

export function AccountPage({ query }) {
  const { t } = useLanguage();
  const { account, accountReady, signOut } = useAccount();
  const requested = query.get('next') ?? '';
  const next = requested === 'cart.html' || /^product-[a-z0-9-]+\.html#product-reviews$/.test(requested) ? requested : '';
  useEffect(() => {
    if (account && window.location.hash === '#orders') document.getElementById('orders')?.scrollIntoView();
  }, [account]);
  return (
    <>
      <Breadcrumbs current={t('Личный кабинет', "My account")} />
      <div className="page-heading"><h1>{t('Личный кабинет', "My account")}</h1></div>
      <div className="section account-layout">
        {!accountReady ? <p role="status">{t('Загружаем профиль…', "Loading account…")}</p> : account ? (
          <>
            <section className="account-profile surface" aria-labelledby="account-profile-title">
              <div><h2 id="account-profile-title">{account.name}</h2><p>{account.email}</p></div>
              <button className="button button--outline" type="button" onClick={signOut}>{t('Выйти', "Sign out")}</button>
              {next && <a className="button button--primary" href={next}>{t('Продолжить', "Continue")}</a>}
              <a href={pageUrl('favorites')}>{t('Избранное', "Favorites")}</a>
            </section>
            <OrderHistory key={account.id} accountId={account.id} />
          </>
        ) : <AccountForm next={next} />}
      </div>
    </>
  );
}
