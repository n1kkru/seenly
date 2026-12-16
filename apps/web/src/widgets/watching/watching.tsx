import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { prisma } from "@seenly/db";
import { getEpisodes, getTitle } from "@/entities/title/api/tmdb";
import { Link } from "@/shared/i18n/navigation";
import { Carousel, Slide, type Series } from "./carousel";
import "./watching.scss";

type Props = {
  series: Series; locale: string; watches: { seasonNumber: number; episodeNumber: number }[];
};

async function NextEpisode(props: Props) {
  const slide = await loadSlide(props);
  return <Slide {...slide} />;
}

async function loadSlide({ series, locale, watches }: Props) {
  const t = await getTranslations("lists");
  const today = new Date().toISOString().slice(0, 10);
  try {
    const title = await getTitle("tv", series.id, locale);
    if (!title?.seasons?.length) throw new Error("Missing seasons");
    const show = { ...series, image: title.backdrop_path || series.image };
    for (const { season_number: season, episode_count: count } of title.seasons) {
      if (season < 1) continue;
      const seen = new Set(watches.filter(w => w.seasonNumber === season).map(w => w.episodeNumber));
      if (count && seen.size === count) continue;
      const episodes = await getEpisodes(series.id, season, locale);
      if (!episodes.length && count) throw new Error("Missing episodes");
      const next = episodes.find(e => !seen.has(e.episode_number));
      if (next) {
        return {
          series: show, season, episode: next.episode_number,
          image: next.still_path, description: next.name,
          future: next.air_date && next.air_date > today ? next.air_date : undefined,
        };
      }
    }
    return { series: show, description: t("caughtUp") };
  } catch {
    const c = await getTranslations("catalogue");
    return { series, description: c("error") };
  }
}

export async function Watching({ userId, locale }: { userId: string; locale: string }) {
  const t = await getTranslations("lists");
  const rows = await prisma.userTitle.findMany({
    where: { userId, status: "WATCHING", title: { type: "TV", tmdbId: { not: null } } },
    orderBy: { statusChangedAt: "desc" },
    select: { title: { select: {
      tmdbId: true, titleRu: true, titleEn: true, originalTitle: true, posterPath: true,
      episodeWatches: { where: { userId, skipped: false }, select: { seasonNumber: true, episodeNumber: true } },
    } } },
  });

  return <Carousel count={rows.length}>
    {!rows.length && <Link href="/search">{t("noWatching")} →</Link>}
    {rows.map(({ title }) => {
      if (!title.tmdbId) return null;
      const series = {
        id: title.tmdbId, image: title.posterPath,
        name: (locale === "ru" && title.titleRu) || title.titleEn || title.originalTitle,
      };
      return <Suspense key={series.id} fallback={<Slide series={series} description="…" />}>
        <NextEpisode series={series} watches={title.episodeWatches} locale={locale} />
      </Suspense>;
    })}
  </Carousel>;
}
