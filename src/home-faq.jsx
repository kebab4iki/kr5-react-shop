import { useLanguage } from './language';
import { pageUrl, storeContact } from './shop';

export const shopQuestions = [
    {
      topic: 'Поиск товара',
      question: 'Как найти товар и выбрать цвет?',
      englishQuestion: 'How do I find a product and choose a color?',
      englishAnswer: <>Use the <a href={pageUrl('catalog')}>catalog</a> to browse categories, search by name or filter by price. The Color section on a product page links to photos and prices for each available color.</>,
      answer: <>В <a href={pageUrl('catalog')}>каталоге</a> можно выбрать категорию, найти товар по названию или отфильтровать модели по цене.
        Если у модели есть несколько расцветок, блок «Цвет» откроет карточку выбранного варианта с его фото и ценой.</>,
    },
    {
      topic: 'Оформление заказа',
      question: 'Как оформить заказ?',
      englishQuestion: 'How do I place an order?',
      englishAnswer: <>Add a product to your <a href={pageUrl('cart')}>cart</a>. Adjust the quantity, select a delivery method and enter your contact details. The cart shows your total and confirms the demo order.</>,
      answer: <>Нажмите «В корзину» рядом с товаром и откройте <a href={pageUrl('cart')}>корзину</a>.
        Измените количество, выберите способ получения и заполните контактные поля.
        Корзина покажет итоговую стоимость и подтверждение учебного заказа.</>,
    },
    {
      topic: 'Адрес и режим работы',
      question: 'Где указаны адрес и часы работы?',
      englishQuestion: 'Where can I find the address and opening hours?',
      englishAnswer: <>Visit the <a href={pageUrl('contacts')}>Contacts page</a> for our Moscow address, phone number and email. We are open {storeContact.hours}.</>,
      answer: <>На странице <a href={pageUrl('contacts')}>«Контакты»</a> указан адрес в Москве — {storeContact.address}.
        Режим работы — {storeContact.hours}. На этой же странице есть телефон и электронная почта.</>,
    },
];

export function HomeFaq() {
  const { t } = useLanguage();
  return (
    <section className="section home-faq" id="faq" aria-labelledby="faq-title">
      <div className="container home-faq__layout">
        <h2 id="faq-title">{t('Частые вопросы', "Frequently asked questions")}</h2>
        <div className="home-faq__items">
          {shopQuestions.map(({ question, englishQuestion, answer, englishAnswer }) => (
            <details className="home-faq__item" name="corekit-faq" key={question}>
              <summary>{t(question, englishQuestion)}</summary>
              <p>{t(answer, englishAnswer)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
