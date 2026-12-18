import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { prisma } from "@seenly/db";
import { getEpisodes, getTitle, type Title } from "@/entities/title/api/tmdb";
import { Link } from "@/shared/i18n/navigation";
import { Carousel, Slide, type Series } from "./carousel";
import { watchingActivity, type Watch } from "./activity";
import "./watching.scss";

type Props = {
  series: Series; locale: string; watches: Watch[]; title: Title | null; newSeason: boolean;
};

async function NextEpisode(props: Props) {
  const slide = await loadSlide(props);
  return <Slide {...slide} newSeason={props.newSeason} />;
}

async function loadSlide({ series, locale, watches, title }: Props) {
  const t = await getTranslations("lists");
  const today = new Date().toISOString().slice(0, 10);
  try {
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
  const today = new Date().toISOString().slice(0, 10);
  const rows = await prisma.userTitle.findMany({
    where: { userId, status: { in: ["WATCHING", "WATCHED", "LOVED", "REGRET"] }, title: { type: "TV", tmdbId: { not: null } } },
    orderBy: { statusChangedAt: "desc" },
    select: { status: true, title: { select: {
      tmdbId: true, titleRu: true, titleEn: true, originalTitle: true, posterPath: true,
      episodeWatches: { where: { userId, skipped: false }, select: { seasonNumber: true, episodeNumber: true, watchedAt: true } },
    } } },
  });

  const slides = (await Promise.all(rows.map(async ({ status, title }) => {
    if (!title.tmdbId) return null;
    const watches = title.episodeWatches;
    if (status !== "WATCHING" && !watches.length) return null;
    const series = {
      id: title.tmdbId, image: title.posterPath,
      name: (locale === "ru" && title.titleRu) || title.titleEn || title.originalTitle,
    };
    const details = await getTitle("tv", series.id, locale).catch(() => null);
    const activity = watchingActivity(watches, details?.seasons, today);
    if (status !== "WATCHING" && !activity.newSeason) return null;
    return { series, title: details, watches, locale, ...activity };
  }))).filter(slide => slide !== null).sort((a, b) => b.activityAt - a.activityAt);

  return <Carousel key={slides.map(({ series }) => series.id).join(",")} count={slides.length}>
    {!slides.length && <Link href="/search">{t("noWatching")} →</Link>}
    {slides.map(slide => {
      return <Suspense key={slide.series.id} fallback={<Slide series={slide.series} newSeason={slide.newSeason} description="…" />}>
        <NextEpisode {...slide} />
      </Suspense>;
    })}
  </Carousel>;
}
