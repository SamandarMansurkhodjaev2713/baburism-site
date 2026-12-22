import { categories } from "~/shared/content";
import { useLocale } from "~/shared/i18n/locale-context";
import { ShopArrowIcon } from "~/shared/ui/icons";
import { SiteLink } from "../layout/site-link";
import { useCategoryArrivals } from "../layout/motion";
import { ShopImage } from "../shop/shop-image";

/** Category tiles; each opens the catalogue filtered to it. */
export function HomeCategories() {
  const { text } = useLocale();
  useCategoryArrivals();
  return (
    <div className="home-categories">
      {categories.map((category, index) => (
        <SiteLink
          to={`catalog?category=${encodeURIComponent(category.id)}`}
          className={`home-category category-${index}`}
          key={category.id}
        >
          <div className="home-category-image">
            {/* On phones the tiles go in pairs; an odd last one takes the whole row. */}
            <ShopImage
              src={category.image}
              alt=""
              sizes={
                categories.length % 2 && index === categories.length - 1
                  ? "(max-width: 700px) 92vw, 30vw"
                  : "(max-width: 700px) 46vw, 30vw"
              }
            />
          </div>
          <div className="home-category-copy">
            <h3>{text(category.title)}</h3>
            <span className="category-link-arrow" aria-hidden="true">
              <ShopArrowIcon />
            </span>
            <p>{text(category.description)}</p>
          </div>
        </SiteLink>
      ))}
    </div>
  );
}
