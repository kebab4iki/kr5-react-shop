import { pageUrl, storeContact } from './shop';

export const shopQuestions = [
    {
      topic: 'Поиск товара',
      question: 'Как найти товар и выбрать цвет?',
      answer: <>В <a href={pageUrl('catalog')}>каталоге</a> можно выбрать категорию, найти товар по названию или отфильтровать модели по цене.
        Если у модели есть несколько расцветок, блок «Цвет» откроет карточку выбранного варианта с его фото и ценой.</>,
    },
    {
      topic: 'Оформление заказа',
      question: 'Как оформить заказ?',
      answer: <>Нажмите «В корзину» рядом с товаром и откройте <a href={pageUrl('cart')}>корзину</a>.
        Измените количество, выберите способ получения и заполните контактные поля.
        Корзина покажет итоговую стоимость и подтверждение учебного заказа.</>,
    },
    {
      topic: 'Адрес и режим работы',
      question: 'Где указаны адрес и часы работы?',
      answer: <>На странице <a href={pageUrl('contacts')}>«Контакты»</a> указан адрес в Москве — {storeContact.address}.
        Режим работы — {storeContact.hours}. На этой же странице есть телефон и электронная почта.</>,
    },
];

export function HomeFaq() {
  return (
    <section className="section home-faq" id="faq" aria-labelledby="faq-title">
      <div className="container home-faq__layout">
        <h2 id="faq-title">Частые вопросы</h2>
        <div className="home-faq__items">
          {shopQuestions.map(({ question, answer }) => (
            <details className="home-faq__item" name="corekit-faq" key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
