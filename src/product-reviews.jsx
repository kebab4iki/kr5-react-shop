import { useEffect, useState } from 'react';
import { listReviews, removeReview, saveReview } from './account-data';
import { useAccount } from './account-state';
import { pageUrl, productUrl } from './shop';

const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium' });
const ratingFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

function ProductReviewForm({ productId, account, review, onChange }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const comment = fields.get('comment').trim();
    const rating = Number(fields.get('rating'));
    if (comment.length < 3 || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      setError('Выберите оценку и напишите отзыв длиной от трёх символов.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const record = {
        productId, accountId: account.id, author: account.name, rating, comment, updatedAt: Date.now(),
      };
      await saveReview(record);
      onChange(record, review ? 'Отзыв обновлён.' : 'Отзыв добавлен.');
    } catch {
      setError('Не удалось сохранить отзыв.');
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await removeReview(productId, account.id);
      onChange(null, 'Отзыв удалён.');
    } catch {
      setError('Не удалось удалить отзыв.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="feature-form product-review-form surface" onSubmit={submit}>
      <h3>{review ? 'Ваш отзыв' : 'Оставить отзыв'}</h3>
      <div className="field">
        <label htmlFor="product-review-rating">Оценка</label>
        <select id="product-review-rating" name="rating" defaultValue={review?.rating ?? ''} required>
          <option value="" disabled>Выберите оценку</option>
          {[5, 4, 3, 2, 1].map((rating) => <option value={rating} key={rating}>{rating} из 5</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="product-review-comment">Отзыв</label>
        <textarea id="product-review-comment" name="comment" defaultValue={review?.comment ?? ''}
          required minLength={3} maxLength={700} />
      </div>
      {error && <p role="alert" className="feature-error">{error}</p>}
      <div className="review-form__actions">
        <button className="button button--primary" type="submit" disabled={busy}>
          {review ? 'Сохранить изменения' : 'Отправить отзыв'}
        </button>
        {review && <button className="button button--outline" type="button" disabled={busy} onClick={remove}>Удалить отзыв</button>}
      </div>
    </form>
  );
}

export function ProductReviews({ product }) {
  const { account, accountReady } = useAccount();
  const [reviews, setReviews] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    listReviews(product.id)
      .then((items) => { if (active) setReviews(items); })
      .catch(() => { if (active) setLoadError(true); })
      .finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, [product.id]);

  const own = reviews.find((review) => review.accountId === account?.id);
  const average = reviews.length && reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  const sorted = [...reviews].sort((a, b) => b.updatedAt - a.updatedAt);

  function update(review, message) {
    setReviews((previous) => {
      const others = previous.filter((item) => item.accountId !== account.id);
      return review ? [...others, review] : others;
    });
    setNotice(message);
  }

  return (
    <section className="product-reviews" id="product-reviews" aria-labelledby="product-reviews-title">
      <h2 id="product-reviews-title">Отзывы о товаре</h2>
      {loadError && <p role="alert" className="feature-error">Не удалось загрузить отзывы.</p>}
      {!loaded && <p role="status">Загружаем отзывы…</p>}
      {loaded && !loadError && (
        <div className="product-reviews__layout">
          <div className="product-reviews__list">
            {reviews.length ? (
              <>
                <p className="product-reviews__average">
                  <span aria-hidden="true">★</span> {ratingFormat.format(average)} из 5 · отзывов: {reviews.length}
                </p>
                {sorted.map(({ accountId, author, rating, comment, updatedAt }) => (
                  <article className="product-review surface" key={accountId}>
                    <div className="product-review__meta">
                      <strong>{author}</strong>
                      <time dateTime={new Date(updatedAt).toISOString()}>{dateFormat.format(updatedAt)}</time>
                    </div>
                    <p className="product-review__rating"><span aria-hidden="true">{'★'.repeat(rating)}{'☆'.repeat(5 - rating)}</span> {rating} из 5</p>
                    <p>{comment}</p>
                  </article>
                ))}
              </>
            ) : <p className="surface empty-state">На этот товар пока нет отзывов.</p>}
          </div>
          {accountReady && (account ? (
            <ProductReviewForm key={`${account.id}:${own?.updatedAt ?? 'new'}`} account={account} productId={product.id} review={own} onChange={update} />
          ) : (
            <div className="surface empty-state favorites-empty">
              <p>Войдите в личный кабинет, чтобы поставить оценку и написать отзыв.</p>
              <a className="button button--primary" href={pageUrl('account', { next: `${productUrl(product)}#product-reviews` })}>Войти</a>
            </div>
          ))}
        </div>
      )}
      <p className="feature-hint" role="status">{notice}</p>
    </section>
  );
}
