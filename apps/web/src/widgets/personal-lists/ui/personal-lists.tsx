import { getLocale, getTranslations } from "next-intl/server";
import { loadPersonalLists } from "../model/load-personal-lists";
import { TV_STATUSES } from "@seenly/shared";
import { Link } from "@/shared/i18n/navigation";
import { TitleGrid } from "@/widgets/title-grid";
import { Collections } from "@/widgets/collections";
import "./personal-lists.scss";

export async function PersonalLists({ userId, list }: {
  userId: string; list?: string | string[];
}) {
  const locale = await getLocale();
  const t = await getTranslations("lists");
  const collections = await getTranslations("collections");
  const { current, items, counts } = await loadPersonalLists(userId, locale, list);
  return (
    <section className="personal-lists">
      <nav aria-label={t("label")}>
        {TV_STATUSES.map(status => (
          <Link key={status} href={status === "WATCHED" ? "/library" : "/library?list=" + status.toLowerCase()}
            aria-current={list !== "collections" && current === status ? "page" : undefined}>
            {t(status)} <span>{counts[status]}</span>
          </Link>
        ))}
        <Link href="/library?list=collections" aria-current={list === "collections" ? "page" : undefined}>{collections("heading")}</Link>
      </nav>
      {list === "collections" ? <Collections userId={userId} library /> : items.length ? <TitleGrid items={items} signedIn /> : (
        <div className="personal-lists__empty">
          <p>{t("empty", { status: t(current) })}</p>
          <Link href="/search">{t("search")} →</Link>
        </div>
      )}
    </section>
  );
}
