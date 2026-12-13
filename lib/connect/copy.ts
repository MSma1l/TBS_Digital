/**
 * Copy of the two standalone pages /feedback and /contacts (components/connect/*), in the three
 * languages. Romanian and Russian are verbatim from the approved mockup where it has the text.
 */
import type { LocalizedText } from "@/lib/i18n/content";

const L = (ro: string, ru: string, en: string): LocalizedText => ({ ro, ru, en });

export const CONNECT = {
  tabsLabel: L("Pagini", "Страницы", "Pages"),
  tabFeedback: L("Feedback", "Отзыв", "Feedback"),
  tabContacts: L("Contacte", "Контакты", "Contacts"),
  newTab: L("(se deschide într-o filă nouă)", "(откроется в новой вкладке)", "(opens in a new tab)"),
};

export const FEEDBACK = {
  /* The question mark is set apart because the design prints it in red. */
  titleTop: L("Cum a fost", "Какие у вас", "How was"),
  titleBottom: L("experiența ta", "впечатления", "your experience"),
  titleMark: L("?", "?", "?"),
  steps: [
    L("Alege o notă de la 1 la 5 stele", "Выберите оценку от 1 до 5 звёзд", "Pick a rating from 1 to 5 stars"),
    L("Scrie câteva cuvinte, dacă vrei", "Напишите пару слов, если хотите", "Write a few words, if you like"),
    L(
      "Apasă „Trimite feedback” și gata",
      "Нажмите «Отправить отзыв», и готово",
      "Press “Send feedback” and you’re done",
    ),
  ],

  rateTitle: L("Cum ne evaluezi?", "Как вы нас оцениваете?", "How do you rate us?"),
  rateText: L("Alege de la 1 la 5 stele.", "Выберите от 1 до 5 звёзд.", "Choose from 1 to 5 stars."),
  rateHint: L("Atinge o stea ca să dai o notă", "Нажмите на звезду, чтобы поставить оценку", "Tap a star to rate"),
  /* One per score, 1 to 5. */
  scores: [
    L("Slab", "Плохо", "Poor"),
    L("Sub așteptări", "Ниже ожиданий", "Below expectations"),
    L("În regulă", "Нормально", "Okay"),
    L("Bine", "Хорошо", "Good"),
    L("Excelent", "Отлично", "Excellent"),
  ],
  /* Accessible names: "4 stele", "{rating} din 5 stele". */
  stars: {
    one: L("{n} stea", "{n} звезда", "{n} star"),
    few: L("{n} stele", "{n} звезды", "{n} stars"),
    other: L("{n} stele", "{n} звёзд", "{n} stars"),
  },
  ratedOf: L("{n} din 5 stele", "{n} из 5 звёзд", "{n} out of 5 stars"),

  comment: L("Comentariul tău", "Ваш комментарий", "Your comment"),
  commentPlaceholder: L(
    "Ce ți-a plăcut? Ce am putea face mai bine?",
    "Что вам понравилось? Что мы могли бы улучшить?",
    "What did you like? What could we do better?",
  ),
  commentField: L("Comentariul", "Комментарий", "The comment"),
  commentCount: L("{n} din {max} caractere", "{n} из {max} символов", "{n} of {max} characters"),
  name: L("Numele tău", "Ваше имя", "Your name"),
  optional: L("(opțional)", "(необязательно)", "(optional)"),
  namePlaceholder: L("Cum să ne adresăm?", "Как к вам обращаться?", "What should we call you?"),
  nameField: L("Numele", "Имя", "The name"),

  submit: L("Trimite feedback", "Отправить отзыв", "Send feedback"),
  sending: L("Se trimite…", "Отправляем…", "Sending…"),
  publicNote: L(
    "Nota, comentariul și numele apar public pe această pagină.",
    "Оценка, комментарий и имя будут видны всем на этой странице.",
    "Your rating, comment and name appear publicly on this page.",
  ),

  errRating: L("Alege mai întâi o notă.", "Сначала выберите оценку.", "Choose a rating first."),
  errRate: L(
    "Ai trimis mai multe recenzii într-un timp scurt. Încearcă din nou puțin mai târziu.",
    "Вы отправили несколько отзывов подряд. Попробуйте ещё раз чуть позже.",
    "You have sent several reviews in a short time. Please try again a little later.",
  ),
  errGeneric: L(
    "Recenzia nu s-a trimis. Textul tău e păstrat, încearcă din nou.",
    "Отзыв не отправился. Ваш текст сохранён, попробуйте ещё раз.",
    "Your review was not sent. Your text is kept, please try again.",
  ),

  successTitle: L("Mulțumim pentru feedback!", "Спасибо за отзыв!", "Thank you for your feedback!"),
  successText: L(
    "Recenzia ta apare deja mai jos, pe această pagină.",
    "Ваш отзыв уже появился ниже на этой странице.",
    "Your review is already shown below on this page.",
  ),
  again: L("Lasă încă o recenzie", "Оставить ещё один отзыв", "Leave another review"),
};

export const REVIEWS = {
  title: L("Ce spun oamenii", "Что о нас говорят", "What people say"),
  live: L("în direct", "онлайн", "live"),
  /* Plural forms by Intl.PluralRules category; a missing category reads as "other". */
  count: {
    one: L("{n} recenzie", "{n} отзыв", "{n} review"),
    few: L("{n} recenzii", "{n} отзыва", "{n} reviews"),
    many: L("{n} recenzii", "{n} отзывов", "{n} reviews"),
    other: L("{n} de recenzii", "{n} отзыва", "{n} reviews"),
  },
  anonymous: L("Anonim", "Аноним", "Anonymous"),
  justNow: L("chiar acum", "только что", "just now"),
  more: L("Arată mai multe", "Показать ещё", "Show more"),
  loading: L("Se încarcă recenziile…", "Загружаем отзывы…", "Loading reviews…"),
  empty: L(
    "Încă nu sunt recenzii. Fii tu primul care ne spune cum a fost.",
    "Отзывов пока нет. Станьте первым, кто расскажет, как всё прошло.",
    "No reviews yet. Be the first to tell us how it went.",
  ),
  unavailable: L(
    "Recenziile nu se pot încărca acum. Reîncercăm automat.",
    "Сейчас отзывы не загружаются. Мы попробуем ещё раз автоматически.",
    "Reviews can’t be loaded right now. We’ll keep trying.",
  ),
};

export const CONTACTS = {
  title: L("Hai să ținem legătura", "Будем на связи", "Let’s keep in touch"),
  titleMark: L(".", ".", "."),
  email: L("Email", "Email", "Email"),
  write: L("Scrie-ne un email", "Написать письмо", "Write us an email"),
  socials: L("Rețele sociale", "Социальные сети", "Social networks"),
  partners: L("Partenerii noștri", "Наши партнёры", "Our partners"),
  ctaTitle: L("Ai o părere despre noi?", "Есть мнение о нашей работе?", "Have an opinion about us?"),
  ctaText: L(
    "Lasă-ne un feedback. Durează mai puțin de un minut.",
    "Оставьте отзыв. Это займёт меньше минуты.",
    "Leave us your feedback. It takes less than a minute.",
  ),
};
