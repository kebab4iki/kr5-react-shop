import { useState } from 'react';
import { fullName } from './account-data';
import { useAccount } from './account-state';
import { useLanguage } from './language';
import { pageUrl, phonePattern } from './shop';

const avatarTypes = ['image/jpeg', 'image/png', 'image/webp'];
const avatarSize = 256;
const avatarMaxBytes = 12 * 1024 * 1024;
const duplicateEmail = 'Профиль с такой почтой уже есть в этом браузере.';

async function prepareAvatar(file) {
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = avatarSize;
    canvas.height = avatarSize;
    const size = Math.min(image.width, image.height);
    canvas.getContext('2d').drawImage(image, (image.width - size) / 2, (image.height - size) / 2,
      size, size, 0, 0, avatarSize, avatarSize);
    return canvas.toDataURL('image/webp', .88);
  } finally {
    image.close();
  }
}

const profileFields = [
  { name: 'lastName', ru: 'Фамилия', en: 'Last name', autoComplete: 'family-name', maxLength: 70 },
  { name: 'name', ru: 'Имя', en: 'First name', autoComplete: 'given-name', maxLength: 70, required: true, pattern: String.raw`.*\S.*` },
  { name: 'middleName', ru: 'Отчество', en: 'Middle name', autoComplete: 'additional-name', maxLength: 70 },
  { name: 'birthday', ru: 'Дата рождения', en: 'Date of birth', type: 'date', autoComplete: 'bday', min: '1900-01-01' },
  { name: 'gender', ru: 'Пол', en: 'Gender', options: [
    ['', 'Не указан', 'Not specified'], ['male', 'Мужской', 'Male'], ['female', 'Женский', 'Female'],
  ] },
  { name: 'email', ru: 'Электронная почта', en: 'Email', type: 'email', autoComplete: 'email', maxLength: 160, required: true },
  { name: 'phone', ru: 'Телефон', en: 'Phone', type: 'tel', autoComplete: 'tel', maxLength: 21, pattern: phonePattern },
  { name: 'address', ru: 'Адрес доставки', en: 'Delivery address', autoComplete: 'street-address', maxLength: 200 },
];

export function AccountProfile({ account, next }) {
  const { t } = useLanguage();
  const { signOut, saveProfile } = useAccount();
  const [avatar, setAvatar] = useState(account.avatar);
  const [processing, setProcessing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const busy = processing || saving;
  const name = fullName(account);
  const today = new Date();
  const latestBirthday = [today.getFullYear(), today.getMonth() + 1, today.getDate()]
    .map((part) => String(part).padStart(2, '0')).join('-');

  const errors = {
    photo: t('Выберите фото в формате JPG, PNG или WebP размером до 12 МБ.', 'Choose a JPG, PNG or WebP photo up to 12 MB.'),
    decode: t('Не удалось открыть фото. Попробуйте выбрать другой файл.', 'Could not open this photo. Try a different file.'),
    email: t(duplicateEmail, 'An account with this email already exists in this browser.'),
    save: t('Не удалось сохранить данные профиля.', 'Could not save your profile details.'),
  };

  async function changeAvatar(event) {
    const [file] = event.currentTarget.files;
    event.currentTarget.value = '';
    if (!file) return;
    setStatus('');
    if (!avatarTypes.includes(file.type) || file.size > avatarMaxBytes) {
      setError('photo');
      return;
    }
    setError('');
    setProcessing(true);
    try {
      setAvatar(await prepareAvatar(file));
    } catch {
      setError('decode');
    } finally {
      setProcessing(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    setStatus('');
    setError('');
    try {
      await saveProfile({ ...fields, avatar });
      setStatus('saved');
    } catch (reason) {
      setError(reason.message === duplicateEmail ? 'email' : 'save');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="account-profile surface" aria-labelledby="account-profile-title">
      <header className="account-profile__header">
        <div className="account-profile__avatar" aria-hidden="true">
          {avatar ? <img src={avatar} alt="" width={avatarSize} height={avatarSize} /> : name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 id="account-profile-title">{name}</h2>
          <p>{account.email}</p>
        </div>
      </header>
      <div className="account-profile__links">
        {next && <a className="button button--primary" href={next}>{t('Продолжить', 'Continue')}</a>}
        <a className="button button--outline" href="#orders">{t('История заказов', 'Order history')}</a>
        <a className="button button--outline" href={pageUrl('favorites')}>{t('Избранное', 'Favorites')}</a>
        <button className="button button--outline" type="button" disabled={saving} onClick={signOut}>{t('Выйти', 'Sign out')}</button>
      </div>
      <form className="feature-form account-profile__form" onSubmit={submit}
        onChange={(event) => { if (event.target.type !== 'file') setStatus(''); }}>
        <h3>{t('Личные данные', 'Personal details')}</h3>
        <div className="field">
          <label htmlFor="profile-avatar">{t('Фото профиля', 'Profile photo')}</label>
          <div className="account-profile__photo">
            <input id="profile-avatar" type="file" accept={avatarTypes.join(',')} disabled={busy} onChange={changeAvatar} />
            {avatar && (
              <button className="button button--outline" type="button" disabled={busy}
                onClick={() => { setAvatar(''); setStatus(''); setError(''); }}>{t('Удалить фото', 'Remove photo')}</button>
            )}
          </div>
        </div>
        <div className="account-profile__fields">
          {profileFields.map(({ name: field, ru, en, options, ...input }) => (
            <div className={`field${field === 'address' ? ' account-profile__address' : ''}`} key={field}>
              <label htmlFor={`profile-${field}`}>{t(ru, en)}</label>
              {options ? (
                <select id={`profile-${field}`} name={field} defaultValue={account[field]} disabled={saving}>
                  {options.map(([value, ruLabel, enLabel]) => <option value={value} key={value}>{t(ruLabel, enLabel)}</option>)}
                </select>
              ) : (
                <input id={`profile-${field}`} name={field} {...input} defaultValue={account[field]}
                  max={input.type === 'date' ? latestBirthday : undefined} readOnly={saving} />
              )}
            </div>
          ))}
        </div>
        {error && <p className="feature-error" role="alert">{errors[error]}</p>}
        <div className="account-profile__save">
          <button className="button button--primary" type="submit" disabled={busy}>
            {t('Сохранить данные', 'Save details')}
          </button>
          <p role="status">{status === 'saved' && t('Данные сохранены', 'Details saved')}</p>
        </div>
      </form>
    </section>
  );
}
