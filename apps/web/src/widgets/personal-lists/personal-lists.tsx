import { getLocale, getTranslations } from "next-intl/server";
import { prisma } from "@seenly/db";
import { currentStatus, TV_STATUSES, overallFromSeasonRatings } from "@seenly/shared";
import { Link } from "@/shared/i18n/navigation";
import type { Card } from "@/widgets/cards/card-item/card-item";
import { TitleGrid } from "@/widgets/title-grid/title-grid";
import { Collections } from "./collections";
import "./personal-lists.scss";

export async function PersonalLists({ userId, list }: {
  userId: string; list?: string | string[];
}) {
  const locale = await getLocale();
  const t = await getTranslations("lists");
  const collections = await getTranslations("collections");
  const current = TV_STATUSES.find(value => value.toLowerCase() === list) ?? "WATCHED";
  const rows = await prisma.userTitle.findMany({
    where: { userId, status: { not: null }, title: { tmdbId: { not: null } } },
    orderBy: { statusChangedAt: "desc" },
    select: { status: true, rating: true, ratingManual: true,
      seasonRatings: { select: { rating: true } }, title: { select: {
      tmdbId: true, type: true, originalTitle: true, titleRu: true, titleEn: true,
      year: true, posterPath: true, tmdbVoteAverage: true,
    } } },
  });
  const items: Card[] = [];
  const counts = { WANT: 0, WATCHED: 0, WATCHING: 0, DROPPED: 0 };
  for (const { title, status: stored, rating, ratingManual, seasonRatings } of rows) {
    const status = currentStatus(stored);
    if (!status || title.tmdbId == null) continue;
    counts[status]++;
    if (status === current) items.push({
      id: title.tmdbId, kind: title.type === "TV" ? "tv" : "movie", status,
      name: (locale === "ru" && title.titleRu) || title.titleEn || title.originalTitle,
      year: title.year, poster: title.posterPath, score: title.tmdbVoteAverage,
      rating: overallFromSeasonRatings(seasonRatings.map(item => item.rating), ratingManual ? rating : null),
    });
  }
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
