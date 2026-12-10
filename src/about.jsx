import { Breadcrumbs } from './components';
import { responsiveSource } from './responsive-image';
import { imageUrl, pageUrl, storeContact } from './shop';

const selections = [
  {
    id: 'phones', title: 'На каждый день', link: 'Смартфоны и планшеты',
    description: 'Устройства для связи, съёмки и чтения. В карточках можно посмотреть разные ракурсы и доступные расцветки.',
  },
  {
    id: 'laptops', title: 'Для работы и учёбы', link: 'Ноутбуки',
    description: 'Модели для занятий дома и в дороге. В каталоге можно отфильтровать ноутбуки по диагонали и объёму оперативной памяти.',
  },
  {
    id: 'coffee-machines', title: 'Для дома', link: 'Кофемашины',
    description: 'Кофемашины для разных способов приготовления. Можно подобрать модель по типу кофе и посмотреть, как она устроена.',
  },
];

export function About() {
  const heroPhoto = 'category-headphones.webp';
  return (
    <div className="about-page">
      <Breadcrumbs current="О нас" />
      <section className="about-hero section" aria-labelledby="about-title">
        <div className="about-intro">
          <h1 id="about-title">О нас</h1>
          <p className="about-lead">Corekit — магазин техники для работы, учёбы и дома.</p>
          <p>Мы собрали в одном каталоге устройства для повседневных дел. Здесь можно подобрать смартфон, найти ноутбук для учёбы или выбрать технику для кухни.</p>
          <a className="button button--primary" href={pageUrl('catalog')}>Открыть каталог</a>
        </div>
        <div className="about-hero__art">
          <img src={imageUrl(heroPhoto)} alt="Беспроводные наушники на бордовом фоне" width="382" height="339"
            srcSet={responsiveSource(heroPhoto)} sizes="(min-width: 900px) 40vw, 90vw" />
        </div>
      </section>

      <section className="about-selection section" aria-labelledby="about-selection-title">
        <div className="about-section-heading">
          <h2 id="about-selection-title">Что есть в Corekit</h2>
          <p>Начните с задачи, для которой ищете технику. В каталоге можно сузить выбор по цене, бренду и характеристикам.</p>
        </div>
        <div className="about-selection__grid">
          {selections.map(({ id, title, description, link }) => {
            const filename = `category-${id}.webp`;
            return (
              <article className="about-selection__card surface" key={id}>
                <img src={imageUrl(filename)} srcSet={responsiveSource(filename)} sizes="(min-width: 768px) 30vw, 90vw"
                  alt="" loading="lazy" decoding="async" />
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <a href={pageUrl('catalog', { category: id })}>{link} <span aria-hidden="true">↗</span></a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="about-visit section" aria-labelledby="about-visit-title">
        <div className="about-section-heading">
          <h2 id="about-visit-title">От выбора до корзины</h2>
          <p>Фотографии, характеристики и цена собраны в карточке товара. Понравившиеся модели можно сохранить в избранном и вернуться к ним позже.
            В корзине видно, как количество товаров и способ получения влияют на итоговую стоимость.</p>
        </div>
        <div className="about-visit__panel surface">
          <div>
            <h3>Где нас найти</h3>
            <p>{storeContact.address}</p>
            <p>{storeContact.hours}</p>
            <a className="button button--outline" href={pageUrl('contacts')}>Контакты</a>
          </div>
          <div>
            <h3>Связаться с нами</h3>
            <p>По вопросам о товарах и заказах позвоните нам или напишите на почту.</p>
            <a href={storeContact.phoneHref}>{storeContact.phone}</a>
            <a href={`mailto:${storeContact.email}`}>{storeContact.email}</a>
          </div>
        </div>
      </section>
    </div>
  );
}
