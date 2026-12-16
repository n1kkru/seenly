import { Text } from "@/shared/ui/text/text";
import { Title } from "@/shared/ui/title/title";
import "@/shared/styles/catalogue.scss";
import "./title.scss";
import {notFound} from "next/navigation";
import {getTranslations,setRequestLocale} from "next-intl/server";
import {Link} from "@/shared/i18n/navigation";
import {CataloguePoster} from "@/entities/title/ui/catalogue-poster";
import Image from "next/image";
import { StatusButtons } from "@/features/library/status-buttons";
import { loadTracker } from "@/features/library/read";
import { EpisodeList, Rating } from "@/features/library/tracker";
import { overallFromSeasonRatings } from "@seenly/shared";
import {displayName,getEpisodes,getTitle,isPreview,year,type Episode} from "@/entities/title/api/tmdb";

export default async function TitlePage({params,searchParams}:{
  params:Promise<{locale:string;type:string;id:string}>;searchParams:Promise<{season?:string|string[]}>;
}) {
  const {locale,type,id}=await params;
  if((type!=="movie" && type!=="tv") || !/^[1-9]\d{0,9}$/.test(id)) notFound();
  setRequestLocale(locale);
  const t=await getTranslations("catalogue");
  const back=<Link href="/search"><Text tag="span">← {t("back")}</Text></Link>;
  let title;
  try { title=await getTitle(type,Number(id),locale); }
  catch { return <section className="catalogue">{back}<Text role="alert">{t("error")}</Text></section>; }
  if(!title) notFound();
  const { signedIn, entry } = await loadTracker(type, title.id);
  const target = { kind: type, id: title.id } as const;
  const tracking = entry?.status === "WATCHED" || entry?.status === "WATCHING";
  const average = overallFromSeasonRatings(entry?.seasonRatings.map(row => row.rating) ?? []);
  const watches = entry?.title.episodeWatches ?? [];
  const seasons=title.seasons ?? [];
  const {season}=await searchParams;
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
  return <article className="catalogue title-catalogue">
    {back}
    {isPreview() && <Text size="14" color="secondary">{t("preview")}</Text>}
    <div className="title-layout">
      {title.backdrop_path && <Image className="title-layout__scene" fill unoptimized alt=""
        src={"https://image.tmdb.org/t/p/w1280" + title.backdrop_path} />}
      <CataloguePoster path={title.poster_path}/>
      <div className="title-layout__summary">
        <Text size="14">{[t(type),year(title),...(title.genres??[]).map(x=>x.name)].filter(Boolean).join(" · ")}</Text>
        <Title tag="h1" size="40" color="white">{displayName(title)}</Title>
        <Text size="14"><b>★ {title.vote_count && title.vote_average!=null ? title.vote_average.toFixed(1)+" / 10" : t("unknown")}</b> · TMDB</Text>
        <StatusButtons id={title.id} kind={type} signedIn={signedIn} status={entry?.status ?? null} />
        {signedIn && <Rating target={target} score={entry?.ratingManual ? entry.rating : null} automatic={average} />}
      </div>
    </div>
    <div className="title-layout__details">
        {title.overview && <Text>{title.overview}</Text>}
        {!!cast?.length && <Text><Text tag="b">{t("cast")}</Text> {cast.join(", ")}</Text>}
        {trailer && <a className="trailer" href={"https://www.youtube.com/watch?v="+trailer.key}><Text tag="span">{t("trailer")} ↗</Text></a>}
    </div>
    {type==="tv" && <section>
      <Title tag="h2" size="24">{t("episodes")}</Title>
      <nav className="season-tabs" aria-label={t("episodes")}>{seasons.map(s=><Link key={s.season_number}
        aria-current={s.season_number===selected?.season_number?"page":undefined}
        href={{pathname:path,query:{season:s.season_number}}} scroll={false}>
        <Text tag="span">{s.name}</Text>
        {watches.some(w => w.seasonNumber === s.season_number) &&
          <small> · ✓ {watches.filter(w => w.seasonNumber === s.season_number).length}</small>}
      </Link>)}</nav>
      {signedIn && selected && episodes.length > 0 && (
        <Rating target={target} season={selected.season_number}
          score={entry?.seasonRatings.find(row => row.seasonNumber === selected.season_number)?.rating ?? null} />
      )}
      {seasonFailed ? <Text role="alert">{t("error")}</Text> : !episodes.length ? <Text>{t("empty")}</Text> :
        selected && <EpisodeList key={selected.season_number} target={target} tracking={tracking}
          season={selected.season_number} episodes={episodes} today={new Date().toISOString().slice(0, 10)}
          watches={watches.filter(row => row.seasonNumber === selected.season_number)} />}
    </section>}
    <footer><a href={"https://www.themoviedb.org/"+type+"/"+id}><Text tag="span">{t("source")} ↗</Text></a><Text tag="small">This product uses the TMDB API but is not endorsed or certified by TMDB.</Text></footer>
  </article>;
}
