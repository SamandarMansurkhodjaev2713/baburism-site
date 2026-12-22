import { settings } from "~/shared/content";
import { common } from "~/shared/i18n/common-messages";
import type { Localized } from "~/shared/i18n/locale";
import { useLocale } from "~/shared/i18n/locale-context";
import { ArrowIcon } from "~/shared/ui/icons";
import { responsiveImage } from "~/shared/ui/responsive-image";
import { SiteLink } from "../layout/site-link";
import { useShell } from "../layout/shell-context";
import { homeMessages } from "./messages";

type Stop = { image: string; to: string; title: Localized; action: Localized };

/** What stands on the tables, and where each view leads next. */
const STOPS: readonly Stop[] = [
  {
    image: "space/plates.jpg",
    to: "catalog?category=porcelain",
    title: homeMessages.spacePlates,
    action: homeMessages.spaceToPorcelain,
  },
  {
    image: "space/box.jpg",
    to: "catalog?category=objects",
    title: homeMessages.spaceBox,
    action: homeMessages.spaceToObjects,
  },
  {
    image: "space/figures.jpg",
    to: "visit",
    title: homeMessages.spaceFigures,
    action: homeMessages.spaceToVisit,
  },
];

/**
 * Entering the space: the hall opens like a doorway and its lights come up while the page scrolls
 * (see motion.css), then three views lead from the tables to the objects themselves.
 */
export function HomeSpace() {
  const { locale, t } = useLocale();
  const { openLightbox } = useShell();
  const title = t(common.spaceName);
  const gallery = settings.spacePhotos.map((src) => ({ src, title }));
  const [hall] = gallery;

  return (
    <div className="home-space">
      {hall && (
        <button
          className="home-space-hall"
          onClick={() => openLightbox(hall, gallery)}
          aria-label={t(common.viewSpacePhoto)}
        >
          <img {...responsiveImage(hall.src, "max(100vw, 720px)")} loading="lazy" alt={title} />
        </button>
      )}
      <div className="home-space-stops">
        {STOPS.map((stop) => (
          <SiteLink to={stop.to} className="home-space-stop" key={stop.image}>
            <span className="home-space-image">
              <img
                {...responsiveImage(stop.image, "auto, (max-width: 700px) 92vw, 36vw")}
                loading="lazy"
                alt=""
              />
            </span>
            <span className="home-space-caption">
              <span className="home-space-title">{stop.title[locale]}</span>
              <span className="home-space-action">
                {stop.action[locale]}
                <ArrowIcon />
              </span>
            </span>
          </SiteLink>
        ))}
      </div>
    </div>
  );
}
