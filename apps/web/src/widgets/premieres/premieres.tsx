import { CardImage } from "@/shared/ui/skeleton/card-image";
import { getTranslations } from "next-intl/server";
import { loadTrackedSeries } from "@/features/library/tracked-series";
import { Link } from "@/shared/i18n/navigation";
import { Title } from "@/shared/ui/title/title";
import { upcomingEpisodes } from "./premiere";
import "./premieres.scss";

export async function Premieres({ userId, locale }: { userId: string; locale: string }) {
  const tracked = await loadTrackedSeries(userId, locale);
  const items = upcomingEpisodes(tracked, new Date().toISOString().slice(0, 10));
  if (!items.length) return null;

  const home = await getTranslations("home");
  const lists = await getTranslations("lists");
  const month = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
  return <section className="premieres">
    <Title>{home("premieres")}</Title>
    <div className="premieres__list">
      {items.map(({ series, season, episode, date }) => {
        const release = new Date(date);
        return <Link className="premieres__card" key={series.id}
          href={{ pathname: "/title/tv/" + series.id, query: { season } }}>
          {series.image && <CardImage className="premieres__image" fill unoptimized
            src={"https://image.tmdb.org/t/p/w780" + series.image} alt="" />}
          <time className="premieres__date" dateTime={date}>
            <b className="premieres__day">{release.getUTCDate()}</b>
            {month.format(release)}
          </time>
          <div>
            <span className="premieres__episode">{lists("episodeLabel", { season, episode })}</span>
            <strong className="premieres__name">{series.name}</strong>
          </div>
        </Link>;
      })}
    </div>
  </section>;
}
