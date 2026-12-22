import { useState } from "react";
import { useLocale } from "~/shared/i18n/locale-context";
import { responsiveImage } from "~/shared/ui/responsive-image";
import { shopMessages } from "./messages";

type ShopImageProps = { src: string; alt: string; eager?: boolean; sizes: string };

/** Product imagery with a quiet text placeholder when a file is missing or fails to load. */
export function ShopImage({ src, alt, eager = false, sizes }: ShopImageProps) {
  const { t } = useLocale();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return <span className="shop-photo-empty">{t(shopMessages.imageUnavailable)}</span>;
  }
  return (
    <img
      {...responsiveImage(src, sizes)}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      onError={() => setFailedSrc(src)}
    />
  );
}
