import { Text } from "@/shared/ui/text/text";
import { Title } from "@/shared/ui/title/title";
import "@/shared/styles/catalogue.scss";
import "./title.scss";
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
  const back=<Link href="/search"><Text tag="span">← {t("back")}</Text></Link>;
  let title;
  try { title=await getTitle(type,Number(id),locale); }
  catch { return <section className="catalogue">{back}<Text role="alert">{t("error")}</Text></section>; }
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
  return <article className="catalogue title-catalogue">
    {back}
    {isPreview() && <Text size="14" color="secondary">{t("preview")}</Text>}
    <div className="title-layout">
      <CataloguePoster path={title.poster_path}/>
      <div>
        <Text size="14" color="secondary">{[t(type),year(title),...(title.genres??[]).map(x=>x.name)].filter(Boolean).join(" · ")}</Text>
        <Title tag="h1" size="40">{displayName(title)}</Title>
        {title.overview && <Text>{title.overview}</Text>}
        <Text><Text tag="b">{t("score")}</Text> {title.vote_count && title.vote_average!=null ? title.vote_average.toFixed(1)+" / 10" : t("unknown")}</Text>
        {!!cast?.length && <Text><Text tag="b">{t("cast")}</Text> {cast.join(", ")}</Text>}
        {trailer && <a className="trailer" href={"https://www.youtube.com/watch?v="+trailer.key}><Text tag="span">{t("trailer")} ↗</Text></a>}
      </div>
    </div>
    {type==="tv" && <section>
      <Title tag="h2" size="24">{t("episodes")}</Title>
      <nav className="season-tabs" aria-label={t("episodes")}>{seasons.map(s=><Link key={s.season_number}
        aria-current={s.season_number===selected?.season_number?"page":undefined}
        href={{pathname:path,query:{season:s.season_number}}} scroll={false}><Text tag="span">{s.name}</Text></Link>)}</nav>
      {seasonFailed ? <Text role="alert">{t("error")}</Text> : !episodes.length ? <Text>{t("empty")}</Text> :
      <ol className="episodes">{episodes.map(e=><li key={e.episode_number}><Text tag="span" size="14" color="secondary">{t("episode")} {e.episode_number}</Text>
        <Text tag="strong">{e.name}</Text>{e.air_date && <Text tag="time" size="14" color="secondary" dateTime={e.air_date}>{new Intl.DateTimeFormat(locale,{dateStyle:"medium",timeZone:"UTC"}).format(new Date(e.air_date))}</Text>}</li>)}</ol>}
    </section>}
    <footer><a href={"https://www.themoviedb.org/"+type+"/"+id}><Text tag="span">{t("source")} ↗</Text></a><Text tag="small">This product uses the TMDB API but is not endorsed or certified by TMDB.</Text></footer>
  </article>;
}
