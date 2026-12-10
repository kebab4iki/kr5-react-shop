import { useLanguage } from './language';
import { Breadcrumbs } from './components';
import { responsiveSource } from './responsive-image';
import { imageUrl, pageUrl, storeContact } from './shop';

const selections = [
  {
    id: 'phones', title: 'На каждый день', englishTitle: 'Everyday devices', link: 'Смартфоны и планшеты',
    description: 'Устройства для связи, съёмки и чтения. В карточках можно посмотреть разные ракурсы и доступные расцветки.',
    englishDescription: 'Devices for staying in touch, taking photos and reading. Open a product to see photos from different angles and available colors.',
  },
  {
    id: 'laptops', title: 'Для работы и учёбы', englishTitle: 'Work and study', link: 'Ноутбуки',
    description: 'Модели для занятий дома и в дороге. В каталоге можно отфильтровать ноутбуки по диагонали и объёму оперативной памяти.',
    englishDescription: 'Find a laptop for studying at home or on the go. Filter by screen size and memory.',
  },
  {
    id: 'coffee-machines', title: 'Для дома', englishTitle: 'For the home', link: 'Кофемашины',
    description: 'Кофемашины для разных способов приготовления. Можно подобрать модель по типу кофе и посмотреть, как она устроена.',
    englishDescription: 'Compare coffee machines by brewing method and the type of coffee they use.',
  },
];

export function About() {
  const { t, categoryLabel } = useLanguage();
  const heroPhoto = 'category-headphones.webp';
  return (
    <div className="about-page">
      <Breadcrumbs current={t('О нас', "About us")} />
      <section className="about-hero section" aria-labelledby="about-title">
        <div className="about-intro">
          <h1 id="about-title">{t('О нас', "About us")}</h1>
          <p className="about-lead">{t('Corekit — магазин техники для работы, учёбы и дома.', "Corekit is an electronics store for work, study and home.")}</p>
          <p>{t('Мы собрали в одном каталоге устройства для повседневных дел. Здесь можно подобрать смартфон, найти ноутбук для учёбы или выбрать технику для кухни.', "Explore everyday devices in one catalog, from smartphones and laptops for study to appliances for the kitchen.")}</p>
          <a className="button button--primary" href={pageUrl('catalog')}>{t('Открыть каталог', "Browse the catalog")}</a>
        </div>
        <div className="about-hero__art">
          <img src={imageUrl(heroPhoto)} alt={t('Беспроводные наушники на бордовом фоне', "Wireless headphones against a burgundy background")} width="382" height="339"
            srcSet={responsiveSource(heroPhoto)} sizes="(min-width: 900px) 40vw, 90vw" />
        </div>
      </section>

      <section className="about-selection section" aria-labelledby="about-selection-title">
        <div className="about-section-heading">
          <h2 id="about-selection-title">{t('Что есть в Corekit', "What you can find at Corekit")}</h2>
          <p>{t('Начните с задачи, для которой ищете технику. В каталоге можно сузить выбор по цене, бренду и характеристикам.', "Start with what you need the device for. Filter the catalog by price, brand and specifications.")}</p>
        </div>
        <div className="about-selection__grid">
          {selections.map(({ id, title, englishTitle, description, englishDescription, link }) => {
            const filename = `category-${id}.webp`;
            return (
              <article className="about-selection__card surface" key={id}>
                <img src={imageUrl(filename)} srcSet={responsiveSource(filename)} sizes="(min-width: 768px) 30vw, 90vw"
                  alt="" loading="lazy" decoding="async" />
                <div>
                  <h3>{t(title, englishTitle)}</h3>
                  <p>{t(description, englishDescription)}</p>
                  <a href={pageUrl('catalog', { category: id })}>{categoryLabel(id, link)} <span aria-hidden="true">↗</span></a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="about-visit section" aria-labelledby="about-visit-title">
        <div className="about-section-heading">
          <h2 id="about-visit-title">{t('От выбора до корзины', "From browsing to checkout")}</h2>
          <p>{t(`Фотографии, характеристики и цена собраны в карточке товара. Понравившиеся модели можно сохранить в избранном и вернуться к ним позже.
            В корзине видно, как количество товаров и способ получения влияют на итоговую стоимость.`, 'Find photos, specifications and pricing on each product page. Save products to your favorites to find them later. The cart shows how quantities and delivery options affect your total.')}</p>
        </div>
        <div className="about-visit__panel surface">
          <div>
            <h3>{t('Где нас найти', "Find us")}</h3>
            <p>{t(storeContact.address, storeContact.addressEn)}</p>
            <p>{storeContact.hours}</p>
            <a className="button button--outline" href={pageUrl('contacts')}>{t('Контакты', "Contacts")}</a>
          </div>
          <div>
            <h3>{t('Связаться с нами', "Get in touch")}</h3>
            <p>{t('По вопросам о товарах и заказах позвоните нам или напишите на почту.', "Call or email us with questions about products and orders.")}</p>
            <a href={storeContact.phoneHref}>{storeContact.phone}</a>
            <a href={`mailto:${storeContact.email}`}>{storeContact.email}</a>
          </div>
        </div>
      </section>
    </div>
  );
}
