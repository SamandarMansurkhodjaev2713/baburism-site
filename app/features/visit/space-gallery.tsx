import { settings } from "~/shared/content";
import { common } from "~/shared/i18n/common-messages";
import { useLocale } from "~/shared/i18n/locale-context";
import { responsiveImage } from "~/shared/ui/responsive-image";
import { useShell } from "../layout/shell-context";

/** Repeating editorial rhythm after the opening view: tall + wide, two halves, one panorama. */
const RHYTHM = 5;

type SpaceGalleryProps = {
  /** Leaves out photos already shown above. */
  skip?: number;
};

/**
 * Photos of the space from settings. The first photo of a complete gallery opens it as a wide
 * view; the rest follow the rhythm in `space-gallery` styles. Frames crop, the lightbox shows whole photos.
 */
export function SpaceGallery({ skip = 0 }: SpaceGalleryProps) {
  const { t } = useLocale();
  const { openLightbox } = useShell();
  const title = t(common.spaceName);
  const gallery = settings.spacePhotos.map((src) => ({ src, title }));
  const photos = gallery.slice(skip);
  if (!photos.length) return null;
  const hasLead = skip === 0;

  return (
    <div className="space-gallery">
      {photos.map((photo, index) => (
        <button
          key={`${photo.src}-${index}`}
          data-slot={hasLead && index === 0 ? "lead" : (index - (hasLead ? 1 : 0)) % RHYTHM}
          onClick={() => openLightbox(photo, gallery)}
          aria-label={t(common.viewSpacePhoto)}
        >
          <img
            {...responsiveImage(photo.src, "(max-width: 700px) 135vw, 64vw")}
            loading={hasLead && index === 0 ? "eager" : "lazy"}
            fetchPriority={hasLead && index === 0 ? "high" : "auto"}
            alt={title}
          />
        </button>
      ))}
    </div>
  );
}
