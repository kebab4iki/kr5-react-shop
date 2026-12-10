import { useEffect, useState } from 'react';
import { listOrders } from './account-data';
import { useAccount } from './account-state';
import { Breadcrumbs } from './components';
import { formatMoney, pageUrl, productUrl } from './shop';

const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium', timeStyle: 'short' });

function AccountForm({ next }) {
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
      <div className="account-switch" role="group" aria-label="Вход или регистрация">
        <button className="button button--outline" type="button" aria-pressed={!creating} disabled={busy}
          onClick={() => { setCreating(false); setError(''); }}>Вход</button>
        <button className="button button--outline" type="button" aria-pressed={creating} disabled={busy}
          onClick={() => { setCreating(true); setError(''); }}>Регистрация</button>
      </div>
      <p className="feature-hint">Демонстрационный профиль хранится в этом браузере. Используйте отдельный пароль для Corekit.</p>
      <form className="feature-form" key={String(creating)} onSubmit={submit}>
        {creating && (
          <div className="field">
            <label htmlFor="account-name">Имя</label>
            <input id="account-name" name="name" autoComplete="name" required maxLength={70} pattern={String.raw`.*\S.*`} />
          </div>
        )}
        <div className="field">
          <label htmlFor="account-email">Электронная почта</label>
          <input id="account-email" name="email" type="email" autoComplete="username" required maxLength={160} />
        </div>
        <div className="field">
          <label htmlFor="account-password">Пароль</label>
          <input id="account-password" name="password" type="password" autoComplete={creating ? 'new-password' : 'current-password'}
            required minLength={creating ? 8 : undefined} maxLength={128}
            aria-describedby={creating ? 'account-password-hint' : undefined} />
          {creating && <p className="feature-hint" id="account-password-hint">Не менее 8 символов.</p>}
        </div>
        {error && <p className="feature-error" role="alert">{error}</p>}
        <button className="button button--primary" type="submit" disabled={busy}>
          {creating ? 'Создать профиль' : 'Войти'}
        </button>
      </form>
    </div>
  );
}

function OrderHistory({ accountId }) {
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
      <h2 id="account-orders-title">История заказов</h2>
      {error && <p role="alert" className="feature-error">Не удалось загрузить заказы.</p>}
      {!error && orders === null && <p role="status">Загружаем заказы…</p>}
      {orders?.length === 0 && <p className="surface empty-state">Здесь появятся заказы, оформленные из этого профиля.</p>}
      {orders?.map((order) => (
        <details className="account-order surface" key={order.id}>
          <summary>
            <span><strong>Заказ № {order.number}</strong><time dateTime={new Date(order.createdAt).toISOString()}>{dateFormat.format(order.createdAt)}</time></span>
            <span><strong>{formatMoney(order.total)}</strong><small>Оформлен</small></span>
          </summary>
          <div className="account-order__body">
            <ul>
              {order.lines.map((line) => (
                <li key={line.productId}>
                  <a href={productUrl({ id: line.productId })}>{line.name}</a>
                  <span>{line.quantity} шт. · {formatMoney(line.total)}</span>
                </li>
              ))}
            </ul>
            <p>{order.delivery === 'courier' ? 'Доставка' : 'Самовывоз'} · {formatMoney(order.deliveryFee)}</p>
            {order.discount > 0 && <p>Промокод {order.promoCode} · скидка {formatMoney(order.discount)}</p>}
          </div>
        </details>
      ))}
    </section>
  );
}

export function AccountPage({ query }) {
  const { account, accountReady, signOut } = useAccount();
  const requested = query.get('next') ?? '';
  const next = requested === 'cart.html' || /^product-[a-z0-9-]+\.html#product-reviews$/.test(requested) ? requested : '';
  useEffect(() => {
    if (account && window.location.hash === '#orders') document.getElementById('orders')?.scrollIntoView();
  }, [account]);
  return (
    <>
      <Breadcrumbs current="Личный кабинет" />
      <div className="page-heading"><h1>Личный кабинет</h1></div>
      <div className="section account-layout">
        {!accountReady ? <p role="status">Загружаем профиль…</p> : account ? (
          <>
            <section className="account-profile surface" aria-labelledby="account-profile-title">
              <div><h2 id="account-profile-title">{account.name}</h2><p>{account.email}</p></div>
              <button className="button button--outline" type="button" onClick={signOut}>Выйти</button>
              {next && <a className="button button--primary" href={next}>Продолжить</a>}
              <a href={pageUrl('favorites')}>Избранное</a>
            </section>
            <OrderHistory key={account.id} accountId={account.id} />
          </>
        ) : <AccountForm next={next} />}
      </div>
    </>
  );
}
