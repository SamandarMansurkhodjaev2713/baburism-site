import { settings } from "~/shared/content";
import { telegramUsername } from "~/shared/content/telegram";
import { useLocale } from "~/shared/i18n/locale-context";
import { PAGE_TITLES } from "~/shared/routing/meta";
import { SiteLink } from "../layout/site-link";

const documents = {
  privacy: {
    ru: [
      [
        "Обращения в Boburism",
        "Когда вы открываете Telegram из формы или подборки, имя, контакт, текст и выбранные предметы, если они указаны, передаются Telegram в адресе ссылки. Он может остаться в истории браузера. Команда увидит сообщение только после отправки в чате и использует его для ответа и обсуждения заказа. Не указывайте банковские данные или номера документов.",
      ],
      [
        "Что остаётся в браузере",
        "Сайт не хранит обращения на своём сервере. Язык и избранное остаются в браузере до изменения или очистки данных сайта. Для навигации используются временные данные вкладки. Публичная часть сайта не использует рекламные или аналитические трекеры.",
      ],
      [
        "Сторонние сервисы",
        "GitHub Pages получает IP-адрес и технические сведения о запросе для работы и защиты сайта. При открытии карты, видео или внешней ссылки соответствующий сервис получает данные запроса. Сервисы могут обрабатывать их за пределами Узбекистана по своим правилам.",
      ],
      [
        "Ваши права",
        "Чтобы узнать, какие сведения о вас есть у команды, исправить или удалить их либо отозвать согласие, напишите в Telegram из того же аккаунта и укажите дату обращения. Переписка хранится отдельно от сайта. Очистка браузера её не удаляет.",
      ],
    ],
    uz: [
      [
        "Boburism bilan aloqa",
        "Shakl yoki tanlovdan Telegramni ochganingizda kiritilgan ism, aloqa maʼlumotlari, matn va tanlangan buyumlar havola orqali Telegramga uzatiladi. Havola brauzer tarixida qolishi mumkin. Jamoa xabarni chatda yuborganingizdan keyin koʻradi va undan javob berish hamda buyurtmani muhokama qilish uchun foydalanadi. Bank yoki hujjat raqamlarini yozmang.",
      ],
      [
        "Brauzerdagi maʼlumotlar",
        "Sayt xabarlarni oʻz serverida saqlamaydi. Til va saralangan buyumlar ularni oʻzgartirguningizcha yoki sayt maʼlumotlarini tozalaguningizcha brauzerda qoladi. Sahifalar orasida oʻtish uchun vaqtinchalik maʼlumotlar saqlanadi. Ommaviy sahifalarda reklama yoki tahlil trekerlari yoʻq.",
      ],
      [
        "Boshqa xizmatlar",
        "GitHub Pages sayt ishlashi va xavfsizligi uchun IP manzil va soʻrovning texnik maʼlumotlarini oladi. Xarita, video yoki tashqi havolani ochsangiz, tegishli xizmat soʻrov maʼlumotlarini oladi. Xizmatlar ularni oʻz qoidalariga muvofiq Oʻzbekistondan tashqarida qayta ishlashi mumkin.",
      ],
      [
        "Huquqlaringiz",
        "Maʼlumotlaringiz bilan tanishish, ularni tuzatish, oʻchirish yoki roziligingizni qaytarib olish uchun Telegramda oʻsha hisobdan yozing va murojaat sanasini koʻrsating. Yozishmalar saytdan alohida saqlanadi. Brauzerni tozalash ularni oʻchirmaydi.",
      ],
    ],
    en: [
      [
        "Contacting Boburism",
        "Opening Telegram from a form or selection passes the details you include (name, contact, message and selected objects) to Telegram in a link. The link may remain in your browser history. The team sees the message only once you send it in the chat and uses it to reply and discuss your order. Please omit payment and identity document numbers.",
      ],
      [
        "In your browser",
        "The site does not store enquiries on its server. Your language and favourites stay in your browser until changed or site data is cleared. Temporary tab storage supports navigation. Public pages use no advertising or analytics trackers.",
      ],
      [
        "Other services",
        "GitHub Pages receives your IP address and technical request data to serve and protect the site. Opening a map, video or external link sends request data to the corresponding provider. Providers may process data outside Uzbekistan under their own policies.",
      ],
      [
        "Your rights",
        "To access, correct or delete details held by the team or withdraw consent, contact us on Telegram from the same account and include the date of your enquiry. Chats are stored separately. Clearing browser data does not delete them.",
      ],
    ],
  },
  terms: {
    ru: [
      [
        "Каталог и покупка",
        "На сайте Boburism можно посмотреть работы и собрать подборку. Избранное и сообщение в Telegram не резервируют предмет. Сайт не принимает оплату. Перед покупкой уточните у продавца наличие, итоговую цену, способ оплаты, доставку и условия возврата. Обязательные права потребителя сохраняются.",
      ],
      [
        "Изображения и тексты",
        "Цвет на экране может отличаться от оригинала. Уточните размеры и материалы до покупки. Ссылками на страницы можно делиться. Для публикации репродукций и коммерческого использования материалов получите разрешение правообладателя, кроме случаев, предусмотренных законом.",
      ],
      [
        "Использование сайта",
        "Не нарушайте работу сайта и не пытайтесь получить доступ к редактору без разрешения. На внешних площадках действуют их собственные правила. Сообщить об ошибке или обратиться по поводу прав на материалы можно в Telegram.",
      ],
    ],
    uz: [
      [
        "Katalog va xarid",
        "Boburism saytida asarlarni koʻrish va tanlov tuzish mumkin. Saralash yoki Telegram xabari buyumni band qilmaydi. Saytda toʻlov qabul qilinmaydi. Xariddan oldin sotuvchidan buyum mavjudligi, yakuniy narx, toʻlov, yetkazib berish va qaytarish shartlarini aniqlang. Isteʼmolchining qonuniy huquqlari saqlanadi.",
      ],
      [
        "Tasvirlar va matnlar",
        "Ekrandagi rang aslidan farq qilishi mumkin. Xariddan oldin oʻlcham va materialni aniqlang. Sahifalar havolalarini ulashishingiz mumkin. Qonunda nazarda tutilgan hollardan tashqari, reproduksiyalarni chop etish yoki materiallardan tijorat maqsadida foydalanish uchun huquq egasining ruxsatini oling.",
      ],
      [
        "Saytdan foydalanish",
        "Sayt ishiga xalaqit bermang va tahririyat paneliga ruxsatsiz kirishga urinmang. Tashqi xizmatlarda ularning qoidalari amal qiladi. Xatolar yoki mualliflik huquqlari boʻyicha Telegram orqali murojaat qiling.",
      ],
    ],
    en: [
      [
        "Catalogue and purchases",
        "Browse works and create a selection on Boburism. Saving an object or sending a Telegram message does not reserve it. The site takes no payments. Before buying, check availability, final price, payment, delivery and return terms with the seller. Statutory consumer rights are unaffected.",
      ],
      [
        "Images and text",
        "Colours on screen may differ from the original. Confirm dimensions and materials before buying. You may share links to pages. Obtain permission from the rights holder before publishing reproductions or using materials commercially, except where permitted by law.",
      ],
      [
        "Using the site",
        "Do not disrupt the site or attempt to access the editor without permission. External services have their own terms. Please report errors or rights concerns via Telegram.",
      ],
    ],
  },
} as const;

export function LegalPage({ page }: { page: keyof typeof documents }) {
  const { locale, t } = useLocale();
  const user = telegramUsername(settings.salesTelegram);
  const other = page === "privacy" ? "terms" : "privacy";
  return (
    <section className="section privacy-page">
      <h1 className="expressive">
        {page === "privacy"
          ? t({ ru: "Политика конфиденциальности", uz: "Maxfiylik siyosati", en: "Privacy policy" })
          : t(PAGE_TITLES.terms)}
      </h1>
      <div className="article-body">
        <time dateTime="2026-12-29">29.12.2026</time>
        {documents[page][locale].map(([heading, body]) => (
          <div key={heading}>
            <h2>{heading}</h2>
            <p>{body}</p>
          </div>
        ))}
        <p>
          {user ? (
            <a href={`https://t.me/${user}`} rel="noreferrer" target="_blank">
              Telegram · @{user}
            </a>
          ) : (
            <SiteLink to="visit">{t(PAGE_TITLES.visit)}</SiteLink>
          )}
        </p>
        <p>
          <SiteLink to={other}>{t(PAGE_TITLES[other])}</SiteLink>
        </p>
      </div>
    </section>
  );
}
export function PrivacyPage() {
  return <LegalPage page="privacy" />;
}
