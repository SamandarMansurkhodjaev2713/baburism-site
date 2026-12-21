import type { CSSProperties, MouseEvent } from "react";
import { artworkDimensions, artworkMedium, getArtwork, type ArtworkSlug } from "~/shared/content/artworks";
import type { Localized } from "~/shared/i18n/locale";
import { useLocale } from "~/shared/i18n/locale-context";
import { ArrowIcon } from "~/shared/ui/icons";
import { SiteLink } from "../layout/site-link";
import { ArtworkButton } from "./artwork-button";

/** The hang of the Artworks page: each row is one wall, a panorama gets a wall of its own. */
const WALLS: ReadonlyArray<readonly ArtworkSlug[]> = [
  ["samarkand-darboza"],
  ["duality", "pomegranate-feast"],
  ["keeping-balance"],
  ["black-river", "duval"],
  ["chess", "fruit"],
];

/** The painting on the next page grows out of its place on the wall (see motion.css). */
function travelToArtwork(event: MouseEvent<HTMLAnchorElement>) {
  const image = event.currentTarget.closest("figure")?.querySelector<HTMLElement>(".art-button img");
  if (image) image.style.viewTransitionName = "artwork-picture";
}

const messages = {
  title: { ru: "Произведения", uz: "Asarlar", en: "Artworks" },
  intro: {
    ru: "Избранные работы из портфолио Бобура Исмоилова. Откройте изображение, чтобы рассмотреть произведение целиком, или выберите название, чтобы узнать о нём подробнее.",
    uz: "Bobur Ismoilov portfoliosidan tanlangan asarlar. Har bir asarni toʻliq koʻrish va uning maʼlumotlarini alohida sahifada oʻqish mumkin.",
    en: "Selected works from Bobur Ismoilov’s portfolio. Open a painting to view it in full, or select its title for details.",
  },
} as const satisfies Record<string, Localized>;

export function WorksPage() {
  const { locale, t } = useLocale();
  return (
    <section className="section works-page">
      <div className="inner-hero">
        <h1 className="expressive">{t(messages.title)}</h1>
        <p className="inner-intro">{t(messages.intro)}</p>
      </div>
      <div className="art-grid">
        {WALLS.map((wall) => (
          <div className="work-row" key={wall[0]}>
            {wall.map(getArtwork).map((artwork) => (
              <figure
                key={artwork.slug}
                style={{ "--ratio": artwork.image.width / artwork.image.height } as CSSProperties}
              >
                <ArtworkButton artwork={artwork} />
                <figcaption>
                  <div>
                    <SiteLink to={`artwork/${artwork.slug}`} onNavigate={travelToArtwork}>
                      {artwork.title[locale]}
                      <ArrowIcon diagonal />
                    </SiteLink>
                    <span className="work-metadata">
                      {artworkMedium(artwork, locale)} / {artworkDimensions(artwork, locale)}
                    </span>
                  </div>
                  <span className="work-year">{artwork.year}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
