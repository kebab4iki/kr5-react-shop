import { useLanguage } from './language';
import { StoresLink } from './components';
import { pageUrl } from './shop';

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
      englishAnswer: <>Add a product to your <a href={pageUrl('cart')}>cart</a>. Adjust the quantity, select a delivery method and enter your contact details. You can find your order in your account once it’s placed.</>,
      answer: <>Нажмите «В корзину» рядом с товаром и откройте <a href={pageUrl('cart')}>корзину</a>.
        Измените количество, выберите способ получения и заполните контактные поля.
        После оформления заказ появится в личном кабинете.</>,
    },
    {
      topic: 'Адрес и режим работы',
      question: 'Где указаны адрес и часы работы?',
      englishQuestion: 'Where can I find the address and opening hours?',
      englishAnswer: <>Visit <StoresLink /> for store addresses and opening hours. Our phone number and email are on the <a href={pageUrl('contacts')}>Contacts page</a>.</>,
      answer: <>Адреса и часы работы указаны на странице «<StoresLink />». Телефон и электронная почта есть в разделе <a href={pageUrl('contacts')}>«Контакты»</a>.</>,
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
