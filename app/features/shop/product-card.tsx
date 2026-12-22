import type { Product } from "~/shared/content";
import { findArtwork } from "~/shared/content/artworks";
import { useLocale } from "~/shared/i18n/locale-context";
import type { MouseEvent } from "react";
import { pulse } from "~/shared/dom";
import { HeartIcon } from "~/shared/ui/icons";
import { SiteLink } from "../layout/site-link";
import { shopMessages } from "./messages";
import { productPrice } from "./product-model";
import { MAX_SAVED } from "./selection";
import { ShopImage } from "./shop-image";
import { useSavedProducts } from "./use-saved-products";

/** The product picture on the next page grows out of this card's image (see motion.css). */
function travelToProduct(event: MouseEvent<HTMLAnchorElement>) {
  // A product page already holds the travelling name; two names would cancel the transition.
  if (document.querySelector(".shop-product-picture")) return;
  const image = event.currentTarget.closest(".shop-card")?.querySelector<HTMLElement>(".shop-card-image img");
  if (image) image.style.viewTransitionName = "product-picture";
}

export function ProductCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  const { locale, t, text } = useLocale();
  const saved = useSavedProducts();
  const title = text(product.title);
  const isSaved = saved.items.some((item) => item.id === product.slug);
  const limitReached = saved.items.length >= MAX_SAVED && !isSaved;
  const source = product.sourceArtwork ? findArtwork(product.sourceArtwork) : undefined;

  return (
    <article className="shop-card">
      <div className="shop-card-visual">
        <SiteLink
          to={`product/${product.slug}`}
          className="shop-card-image"
          aria-label={title}
          onNavigate={travelToProduct}
        >
          <ShopImage src={product.image} alt={title} eager={eager} sizes="(max-width: 700px) 46vw, 25vw" />
        </SiteLink>
        <button
          className="shop-heart"
          disabled={!saved.ready || limitReached}
          aria-pressed={isSaved}
          aria-label={`${t(isSaved ? shopMessages.removeFromFavorites : shopMessages.saveToFavorites)}: ${title}`}
          onClick={(event) => {
            if (!isSaved) pulse(event.currentTarget.querySelector("svg"));
            saved.toggle(product.slug);
          }}
        >
          <HeartIcon filled={isSaved} />
        </button>
        {product.stock === "sold" && <span className="shop-stock-label">{t(shopMessages.unavailable)}</span>}
      </div>
      <SiteLink to={`product/${product.slug}`} className="shop-card-info" onNavigate={travelToProduct}>
        <h2>{title}</h2>
        <p className="shop-price">{productPrice(product, locale)}</p>
        {source && (
          <p className="shop-source">
            {t(shopMessages.after)} «{source.title[locale]}»
          </p>
        )}
      </SiteLink>
    </article>
  );
}
