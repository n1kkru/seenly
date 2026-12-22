import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { loadTrackedSeries } from "@/features/library/tracked-series";
import { Link } from "@/shared/i18n/navigation";
import { Slider } from "@/shared/ui/slider/slider";
import { CardSkeleton } from "@/widgets/cards/card-skeletons";
import { CardWatching } from "@/widgets/cards/card-watching/card-watching";
import { nextEpisode, watchingSeries, type WatchingSeries } from "./model";
import { MarkEpisode } from "./mark-episode";
import "./watching.scss";

async function NextEpisode({ item, locale }: { item: WatchingSeries; locale: string }) {
  const episode = await nextEpisode(item, locale);
  const props = { series: item.series, newSeason: item.newSeason };
  if (episode.state !== "episode") {
    const t = await getTranslations(episode.state === "error" ? "catalogue" : "lists");
    return <CardWatching {...props} description={t(episode.state)} />;
  }
  return <CardWatching {...props} {...episode}>
    {!episode.future && <MarkEpisode id={item.series.id} name={item.series.name}
      season={episode.season} episode={episode.episode} />}
  </CardWatching>;
}

export async function Watching({ userId, locale }: { userId: string; locale: string }) {
  const t = await getTranslations("lists");
  const tracked = await loadTrackedSeries(userId, locale);
  const slides = watchingSeries(tracked, new Date().toISOString().slice(0, 10));

  return <Slider className="watching" title={t("WATCHING")} key={slides.map(item => item.series.id).join(",")}>
    {!slides.length && <li><Link href="/search">{t("noWatching")} →</Link></li>}
    {slides.map(item => (
      <Suspense key={item.series.id} fallback={<CardSkeleton variant="watching" />}>
        <NextEpisode item={item} locale={locale} />
      </Suspense>
    ))}
  </Slider>;
}
