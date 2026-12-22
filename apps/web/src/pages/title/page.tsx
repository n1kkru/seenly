import { readFilters, searchQuery } from "@/features/search/filters";
import { TitleCollections } from "@/widgets/title-collections/title-collections";
import { seasonBadges } from "@/features/library/season-badges";
import { Text } from "@/shared/ui/text/text";
import { Title } from "@/shared/ui/title/title";
import "@/shared/styles/catalogue.scss";
import "./title.scss";
import {notFound} from "next/navigation";
import {getTranslations,setRequestLocale} from "next-intl/server";
import {Link} from "@/shared/i18n/navigation";
import {CataloguePoster} from "@/entities/title/ui/catalogue-poster";
import { CardImage } from "@/shared/ui/skeleton/card-image";
import { StatusButtons } from "@/features/library/status-buttons";
import { loadTracker } from "@/features/library/read";
import { EpisodeList, Rating } from "@/features/library/tracker";
import { overallFromSeasonRatings } from "@seenly/shared";
import {displayName,getEpisodes,getTitle,isPreview,year,type Episode} from "@/entities/title/api/tmdb";

export default async function TitlePage({params,searchParams}:{
  params:Promise<{locale:string;type:string;id:string}>;searchParams:Promise<{season?:string|string[];from?:string|string[]}>;
}) {
  const {locale,type,id}=await params;
  if((type!=="movie" && type!=="tv") || !/^[1-9]\d{0,9}$/.test(id)) notFound();
  setRequestLocale(locale);
  const t=await getTranslations("catalogue");
  const { season, from } = await searchParams;
  const query = typeof from === "string" ? searchQuery(readFilters(Object.fromEntries(new URLSearchParams(from)))) : {};
  const back=<Link href={{pathname:"/search",query}}><Text tag="span">← {t("back")}</Text></Link>;
  let title;
  try { title=await getTitle(type,Number(id),locale); }
  catch { return <section className="catalogue">{back}<Text role="alert">{t("error")}</Text></section>; }
  if(!title) notFound();
  const { signedIn, entry } = await loadTracker(type, title.id);
  const target = { kind: type, id: title.id } as const;
  const tracking = entry?.status === "WATCHED" || entry?.status === "WATCHING" || entry?.status === "DROPPED";
  const average = overallFromSeasonRatings(entry?.seasonRatings.map(row => row.rating) ?? []);
  const watches = entry?.title.episodeWatches ?? [];
  const seasons=title.seasons ?? [];
  const badges = seasonBadges(seasons, watches, entry?.seasonRatings ?? []);
  const lists = await getTranslations("lists");
  const selected=season===undefined ? (seasons.find(s=>s.season_number===1) ?? seasons[0]) : seasons.find(s=>String(s.season_number)===season);
  if(season!==undefined && !selected) notFound();
  let episodes:Episode[]=[];
  let seasonFailed=false;
  if(type==="tv" && selected) {
    try { episodes=await getEpisodes(Number(id),selected.season_number,locale); } catch { seasonFailed=true; }
  }
  const trailer=title.videos?.results.find(v=>v.type==="Trailer" && v.site==="YouTube" && /^[\w-]+$/.test(v.key));
  const cast=title.credits?.cast.slice(0,8).map(x=>x.name);
  const path="/title/"+type+"/"+id;
  const status = type === "tv" ? title.status : undefined;
  const statusLabel = new Map([
    ["Returning Series", t("returning")], ["Ended", t("ended")], ["Canceled", t("canceled")],
    ["Planned", t("planned")], ["In Production", t("production")], ["Pilot", t("pilot")],
  ]).get(status ?? "");
  const start = year(title);
  const end = (title.last_episode_to_air?.air_date || title.last_air_date)?.slice(0, 4);
  const years = (status === "Ended" || status === "Canceled") && start && end && end > start
    ? `${start}–${end}` : start;
  const regions = new Intl.DisplayNames(locale, { type: "region", style: "short", fallback: "none" });
  const countries = title.production_countries?.map(({ iso_3166_1: code, name }) =>
    /^[A-Z]{2}$/.test(code) ? regions.of(code) ?? name : name
  ).join(", ");
  const runtimes = title.episode_run_time?.filter(minutes => minutes > 0);
  const duration = type === "movie"
    ? title.runtime && title.runtime > 0 ? t("minutes", { value: title.runtime }) : null
    : runtimes?.length ? t("perEpisode", { value: runtimes.join(" / ") }) : null;
  return <article className="catalogue title-catalogue">
    {back}
    {isPreview() && <Text size="14" color="secondary">{t("preview")}</Text>}
    <div className="title-layout">
      {title.backdrop_path && <CardImage className="title-layout__scene" fill unoptimized loading="eager" alt=""
        src={"https://image.tmdb.org/t/p/w1280" + title.backdrop_path} />}
      <CataloguePoster path={title.poster_path}/>
      <div className="title-layout__summary">
        <Text size="14">{[t(type), years, statusLabel, duration, countries, ...(title.genres??[]).map(x=>x.name)].filter(Boolean).join(" · ")}</Text>
        <Title tag="h1" color="white">{displayName(title)}</Title>
        <Text size="14"><b>★ {title.vote_count && title.vote_average!=null ? title.vote_average.toFixed(1)+" / 10" : t("unknown")}</b> · TMDB</Text>
        <StatusButtons id={title.id} kind={type} signedIn={signedIn} status={entry?.status ?? null} />
        {signedIn && <Rating target={target} watched={entry?.status === "WATCHED"} score={entry?.ratingManual ? entry.rating : null} automatic={average} />}
      </div>
    </div>
    <div className="title-layout__details">
        {title.overview && <Text>{title.overview}</Text>}
        {!!cast?.length && <Text><Text tag="b">{t("cast")}</Text> {cast.join(", ")}</Text>}
        {trailer && <a className="trailer" href={"https://www.youtube.com/watch?v="+trailer.key}><Text tag="span">{t("trailer")} ↗</Text></a>}
    </div>
    {type==="tv" && <section>
      <Title tag="h2">{t("episodes")}</Title>
      <nav className="season-tabs" aria-label={t("episodes")}>{seasons.map((s, index)=><Link className="season-tabs__tab" key={s.season_number}
        aria-current={s.season_number===selected?.season_number?"page":undefined}
        href={{pathname:path,query:{season:s.season_number,...(typeof from === "string" ? {from} : {})}}} scroll={false}>
        <Text tag="span">{s.name}</Text>
        {badges[index].score ? (
          <span className="season-tabs__badge season-tabs__badge_rated">
            <span className="sr-only">{lists("seasonRating")} </span>{badges[index].score}
          </span>
        ) : badges[index].complete && (
          <span className="season-tabs__badge">
            <span className="sr-only">{lists("seasonWatched")}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m5 12 4 4L19 6" />
            </svg>
          </span>
        )}
      </Link>)}</nav>
      {seasonFailed ? <Text role="alert">{t("error")}</Text> : !episodes.length ? <Text>{t("empty")}</Text> :
        selected && <EpisodeList key={selected.season_number} target={target} tracking={tracking}
          season={selected.season_number} episodes={episodes} today={new Date().toISOString().slice(0, 10)}
          score={entry?.seasonRatings.find(row => row.seasonNumber === selected.season_number)?.rating ?? null}
          watches={watches.filter(row => row.seasonNumber === selected.season_number)} />}
    </section>}
    <TitleCollections kind={type} tmdbId={title.id} />
    <footer><a href={"https://www.themoviedb.org/"+type+"/"+id}><Text tag="span">{t("source")} ↗</Text></a><Text tag="small">This product uses the TMDB API but is not endorsed or certified by TMDB.</Text></footer>
  </article>;
}
