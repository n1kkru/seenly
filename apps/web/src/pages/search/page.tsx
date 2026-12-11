import {getTranslations, setRequestLocale} from "next-intl/server";
import {Link} from "@/shared/i18n/navigation";
import {CataloguePoster} from "@/entities/title/ui/catalogue-poster";
import {displayName,isPreview,searchTitles,year,type Title} from "@/entities/title/api/tmdb";

export default async function SearchPage({params,searchParams}:{
  params:Promise<{locale:string}>; searchParams:Promise<{q?:string|string[]}>;
}) {
  const {locale}=await params;
  setRequestLocale(locale);
  const t=await getTranslations("search");
  const c=await getTranslations("catalogue");
  const {q}=await searchParams;
  const query=typeof q==="string"?q.trim().slice(0,200):"";
  let results:Title[]=[];
  let failed=false;
  if(query) {
    try { results=await searchTitles(query,locale); } catch { failed=true; }
  }
  const examples=locale==="ru"?["Интерстеллар","Шерлок"]:["Interstellar","Sherlock"];
  return <section className="catalogue">
    <h1>{t("title")}</h1>
    <form className="catalogue-form" role="search">
      <input type="search" name="q" defaultValue={query} maxLength={200} aria-label={t("placeholder")} placeholder={t("placeholder")} required />
      <button>{t("submit")}</button>
    </form>
    {isPreview() && <p className="subtle">{c("preview")}</p>}
    {!query && <div className="examples">{t("examples")} {examples.map(name=><Link key={name} href={{pathname:"/search",query:{q:name}}}>{name}</Link>)}</div>}
    {query && <h2>{t("results")}</h2>}
    {failed ? <p role="alert">{c("error")}</p> : query && !results.length ? <p>{t("none")}</p> : null}
    <ul className="result-grid">{results.map(item=><li key={item.media_type+"-"+item.id}>
      <Link href={"/title/"+item.media_type+"/"+item.id}>
        <CataloguePoster path={item.poster_path}/>
        <strong>{displayName(item)}</strong>
        <span className="subtle">{[c(item.media_type==="tv"?"tv":"movie"),year(item)].filter(Boolean).join(" · ")}</span>
      </Link>
    </li>)}</ul>
  </section>;
}
