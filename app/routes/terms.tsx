import { LegalPage } from "~/features/privacy/privacy-page";
import { localeFromParam, PAGE_TITLES, pageMeta } from "~/shared/routing/meta";
import type { Route } from "./+types/terms";
import type { PageHandle } from "./locale-layout";

export const handle = { page: "terms" } satisfies PageHandle;

export const meta = ({ params }: Route.MetaArgs) => {
  const locale = localeFromParam(params.locale);
  return pageMeta({ locale, path: "terms", title: PAGE_TITLES.terms[locale] });
};

export default function Terms() {
  return <LegalPage page="terms" />;
}
