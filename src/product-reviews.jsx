import { useLanguage } from './language';
import { useEffect, useState } from 'react';
import { listReviews, removeReview, saveReview } from './account-data';
import { useAccount } from './account-state';
import { pageUrl, productUrl } from './shop';


const englishReviewMessages = {
  'Выберите оценку и напишите отзыв длиной от трёх символов.': 'Choose a rating and write a review of at least three characters.',
  'Отзыв обновлён.': 'Review updated.',
  'Отзыв добавлен.': 'Review added.',
  'Не удалось сохранить отзыв.': 'Could not save your review.',
  'Отзыв удалён.': 'Review deleted.',
  'Не удалось удалить отзыв.': 'Could not delete your review.',
};

function ProductReviewForm({ productId, account, review, onChange }) {
  const { t } = useLanguage();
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
      <h3>{review ? t('Ваш отзыв', 'Your review') : t('Оставить отзыв', 'Write a review')}</h3>
      <div className="field">
        <label htmlFor="product-review-rating">{t('Оценка', "Rating")}</label>
        <select id="product-review-rating" name="rating" defaultValue={review?.rating ?? ''} required>
          <option value="" disabled>{t('Выберите оценку', "Select a rating")}</option>
          {[5, 4, 3, 2, 1].map((rating) => <option value={rating} key={rating}>{rating} {t('из 5', 'out of 5')}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="product-review-comment">{t('Отзыв', "Review")}</label>
        <textarea id="product-review-comment" name="comment" defaultValue={review?.comment ?? ''}
          required minLength={3} maxLength={700} />
      </div>
      {error && <p role="alert" className="feature-error">{t(error, englishReviewMessages[error] ?? error)}</p>}
      <div className="review-form__actions">
        <button className="button button--primary" type="submit" disabled={busy}>
          {review ? t('Сохранить изменения', 'Save changes') : t('Отправить отзыв', 'Post review')}
        </button>
        {review && <button className="button button--outline" type="button" disabled={busy} onClick={remove}>{t('Удалить отзыв', "Delete review")}</button>}
      </div>
    </form>
  );
}

export function ProductReviews({ product }) {
  const { t, language } = useLanguage();
  const dateFormat = new Intl.DateTimeFormat(language, { dateStyle: 'medium' });
  const ratingFormat = new Intl.NumberFormat(language, { maximumFractionDigits: 1 });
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
      <h2 id="product-reviews-title">{t('Отзывы о товаре', "Product reviews")}</h2>
      {loadError && <p role="alert" className="feature-error">{t('Не удалось загрузить отзывы.', "Could not load product reviews.")}</p>}
      {!loaded && <p role="status">{t('Загружаем отзывы…', "Loading reviews…")}</p>}
      {loaded && !loadError && (
        <div className="product-reviews__layout">
          <div className="product-reviews__list">
            {reviews.length ? (
              <>
                <p className="product-reviews__average">
                  <span aria-hidden="true">★</span> {ratingFormat.format(average)} {t('из 5', 'out of 5')} · {t(`отзывов: ${reviews.length}`, `reviews: ${reviews.length}`)}
                </p>
                {sorted.map(({ accountId, author, rating, comment, updatedAt }) => (
                  <article className="product-review surface" key={accountId}>
                    <div className="product-review__meta">
                      <strong>{author}</strong>
                      <time dateTime={new Date(updatedAt).toISOString()}>{dateFormat.format(updatedAt)}</time>
                    </div>
                    <p className="product-review__rating"><span aria-hidden="true">{'★'.repeat(rating)}{'☆'.repeat(5 - rating)}</span> {rating} {t('из 5', 'out of 5')}</p>
                    <p>{comment}</p>
                  </article>
                ))}
              </>
            ) : <p className="surface empty-state">{t('На этот товар пока нет отзывов.', "This product has no reviews yet.")}</p>}
          </div>
          {accountReady && (account ? (
            <ProductReviewForm key={`${account.id}:${own?.updatedAt ?? 'new'}`} account={account} productId={product.id} review={own} onChange={update} />
          ) : (
            <div className="surface empty-state favorites-empty">
              <p>{t('Войдите в личный кабинет, чтобы поставить оценку и написать отзыв.', "Sign in to rate and review this product.")}</p>
              <a className="button button--primary" href={pageUrl('account', { next: `${productUrl(product)}#product-reviews` })}>{t('Войти', "Sign in")}</a>
            </div>
          ))}
        </div>
      )}
      <p className="feature-hint" role="status">{t(notice, englishReviewMessages[notice] ?? notice)}</p>
    </section>
  );
}
