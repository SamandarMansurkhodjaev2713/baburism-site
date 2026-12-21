import type { Localized } from "~/shared/i18n/locale";
import { useLocale } from "~/shared/i18n/locale-context";
import { InstagramIcon, TelegramIcon } from "~/shared/ui/icons";

const INSTAGRAM = "msxdsm.one";
const TELEGRAM = "killallofthem13";

const messages = {
  madeBy: { ru: "Разработка сайта", uz: "Sayt ishlab chiquvchisi", en: "Website by" },
  instagram: { ru: "Instagram разработчика", uz: "Ishlab chiquvchi Instagrami", en: "Developer’s Instagram" },
  write: { ru: "Написать в Telegram", uz: "Telegramda yozish", en: "Message on Telegram" },
} as const satisfies Record<string, Localized>;

/** The quiet last line of the footer and the menu: who built the site and how to reach them. */
export function DeveloperCredit() {
  const { t } = useLocale();
  return (
    <div className="developer-credit">
      <span>{t(messages.madeBy)}</span>
      <a
        href={`https://www.instagram.com/${INSTAGRAM}/`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${t(messages.instagram)}: ${INSTAGRAM}`}
      >
        <InstagramIcon />
        <span>{INSTAGRAM}</span>
      </a>
      <a href={`https://t.me/${TELEGRAM}`} target="_blank" rel="noopener noreferrer">
        <TelegramIcon />
        <span>{t(messages.write)}</span>
      </a>
    </div>
  );
}
