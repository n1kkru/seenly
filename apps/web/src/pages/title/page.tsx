import {notFound} from "next/navigation";
import {getTranslations,setRequestLocale} from "next-intl/server";
import {Link} from "@/shared/i18n/navigation";
import {CataloguePoster} from "@/entities/title/ui/catalogue-poster";
import {displayName,getEpisodes,getTitle,isPreview,year,type Episode} from "@/entities/title/api/tmdb";

export default async function TitlePage({params,searchParams}:{
  params:Promise<{locale:string;type:string;id:string}>;searchParams:Promise<{season?:string|string[]}>;
}) {
  const {locale,type,id}=await params;
  if((type!=="movie" && type!=="tv") || !/^[1-9]\d{0,9}$/.test(id)) notFound();
  setRequestLocale(locale);
  const t=await getTranslations("catalogue");
  const back=<Link href="/search">← {t("back")}</Link>;
  let title;
  try { title=await getTitle(type,Number(id),locale); }
  catch { return <section className="catalogue">{back}<p role="alert">{t("error")}</p></section>; }
  if(!title) notFound();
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
  return <article className="catalogue">
    {back}
    {isPreview() && <p className="subtle">{t("preview")}</p>}
    <div className="title-layout">
      <CataloguePoster path={title.poster_path}/>
      <div>
        <p className="subtle">{[t(type),year(title),...(title.genres??[]).map(x=>x.name)].filter(Boolean).join(" · ")}</p>
        <h1>{displayName(title)}</h1>
        {title.overview && <p>{title.overview}</p>}
        <p><b>{t("score")}</b> {title.vote_count && title.vote_average!=null ? title.vote_average.toFixed(1)+" / 10" : t("unknown")}</p>
        {!!cast?.length && <p><b>{t("cast")}</b> {cast.join(", ")}</p>}
        {trailer && <a className="trailer" href={"https://www.youtube.com/watch?v="+trailer.key}>{t("trailer")} ↗</a>}
      </div>
    </div>
    {type==="tv" && <section>
      <h2>{t("episodes")}</h2>
      <nav className="season-tabs" aria-label={t("episodes")}>{seasons.map(s=><Link key={s.season_number}
        aria-current={s.season_number===selected?.season_number?"page":undefined}
        href={{pathname:path,query:{season:s.season_number}}} scroll={false}>{s.name}</Link>)}</nav>
      {seasonFailed ? <p role="alert">{t("error")}</p> : !episodes.length ? <p>{t("empty")}</p> :
      <ol className="episodes">{episodes.map(e=><li key={e.episode_number}><span>{t("episode")} {e.episode_number}</span>
        <strong>{e.name}</strong>{e.air_date && <time dateTime={e.air_date}>{new Intl.DateTimeFormat(locale,{dateStyle:"medium",timeZone:"UTC"}).format(new Date(e.air_date))}</time>}</li>)}</ol>}
    </section>}
    <footer><a href={"https://www.themoviedb.org/"+type+"/"+id}>{t("source")} ↗</a><small>This product uses the TMDB API but is not endorsed or certified by TMDB.</small></footer>
  </article>;
}
