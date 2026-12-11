/**
 * Copy of the header's "Cere ofertă" dialog (components/redesign/QuoteModal.tsx), in the three
 * languages. The consent sentence, the "(opțional)" tag and the error messages are shared with the
 * home calculator (CALC in ./home) so both forms say the same thing.
 */
import type { LocalizedText } from "@/lib/i18n/content";

const L = (ro: string, ru: string, en: string): LocalizedText => ({ ro, ru, en });

export const QUOTE = {
  title: L("Cere o ofertă", "Запросить предложение", "Request a quote"),
  intro: L(
    "Spune-ne pe scurt ce ai nevoie. Revenim cu planul și prețul în cel mult o zi lucrătoare.",
    "Коротко опишите, что вам нужно. Мы вернёмся с планом и ценой не позже чем через рабочий день.",
    "Tell us briefly what you need. We'll come back with the plan and the price within one working day.",
  ),
  close: L("Închide", "Закрыть", "Close"),
  name: L("Nume", "Имя", "Name"),
  email: L("Email", "Email", "Email"),
  phone: L("Telefon", "Телефон", "Phone"),
  project: L("Tip proiect", "Тип проекта", "Project type"),
  projectNone: L("Nu știu încă", "Пока не знаю", "Not sure yet"),
  message: L("Mesaj", "Сообщение", "Message"),
  messagePlaceholder: L(
    "Ce vrei să construiești sau să îmbunătățești?",
    "Что вы хотите создать или улучшить?",
    "What do you want to build or improve?",
  ),
  errName: L("Scrie-ți numele.", "Напишите своё имя.", "Write your name."),
  errMessage: L(
    "Scrie câteva cuvinte despre proiect.",
    "Напишите пару слов о проекте.",
    "Write a few words about the project.",
  ),
  fieldName: L("Numele", "Имя", "The name"),
  fieldMessage: L("Mesajul", "Сообщение", "The message"),
  submit: L("Trimite cererea", "Отправить заявку", "Send the request"),
  sending: L("Se trimite…", "Отправляем…", "Sending…"),
  successTitle: L(
    "Mulțumim, {name}. Cererea a fost trimisă.",
    "Спасибо, {name}. Заявка отправлена.",
    "Thank you, {name}. Your request has been sent.",
  ),
  successTitlePlain: L("Mulțumim. Cererea a fost trimisă.", "Спасибо. Заявка отправлена.", "Thank you. Your request has been sent."),
  successText: L(
    "Revenim cu planul și prețul în cel mult o zi lucrătoare.",
    "Мы вернёмся с планом и ценой не позже чем через рабочий день.",
    "We'll come back with the plan and the price within one working day.",
  ),
  /* Followed by the contact e-mail as a mailto link and a full stop. */
  errFallback: L("Ne poți scrie și direct la ", "Вы также можете написать нам напрямую на ", "You can also email us directly at "),
};
