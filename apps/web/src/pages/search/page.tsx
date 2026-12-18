import { SearchForm } from "@/features/search/search-form";
import { Text } from "@/shared/ui/text/text";
import { Title } from "@/shared/ui/title/title";
import "@/shared/styles/catalogue.scss";
import "./search.scss";
import {getTranslations, setRequestLocale} from "next-intl/server";
import {Link} from "@/shared/i18n/navigation";
import { loadMemberships } from "@/features/library/read";
import type { Card } from "@/widgets/cards/card-item/card-item";
import { TitleGrid } from "@/widgets/title-grid/title-grid";
import {displayName,isPreview,searchTitles,year,type Title as CatalogueTitle} from "@/entities/title/api/tmdb";

export default async function SearchPage({params,searchParams}:{
  params:Promise<{locale:string}>; searchParams:Promise<{q?:string|string[]}>;
}) {
  const {locale}=await params;
  setRequestLocale(locale);
  const t=await getTranslations("search");
  const c=await getTranslations("catalogue");
  const {q}=await searchParams;
  const query=typeof q==="string"?q.trim().slice(0,200):"";
  let results:CatalogueTitle[]=[];
  let failed=false;
  if(query) {
    try { results=await searchTitles(query,locale); } catch { failed=true; }
  }
  const examples=locale==="ru"?["Интерстеллар","Шерлок"]:["Interstellar","Sherlock"];
  const { signedIn, memberships } = await loadMemberships(results.map(item => item.id));
  const cards: Card[] = results.map(item => ({
    id: item.id,
    kind: item.media_type === "tv" ? "tv" : "movie",
    name: displayName(item),
    year: year(item),
    poster: item.poster_path,
    score: item.vote_count ? item.vote_average : null,
    status: memberships.get(item.media_type + "/" + item.id)?.status ?? null,
    rating: memberships.get(item.media_type + "/" + item.id)?.rating ?? null,
  }));
  return <section className="catalogue">
    <Title tag="h1">{t("title")}</Title>
    <SearchForm query={query} />
    {isPreview() && <Text size="14" color="secondary">{c("preview")}</Text>}
    {!query && <div className="examples"><Text tag="span">{t("examples")}</Text> {examples.map(name=><Link key={name} href={{pathname:"/search",query:{q:name}}}><Text tag="span">{name}</Text></Link>)}</div>}
    {query && <Title tag="h2">{t("results")}</Title>}
    {failed ? <Text role="alert">{c("error")}</Text> : query && !results.length ? <Text>{t("none")}</Text> : null}
    <TitleGrid items={cards} signedIn={signedIn} />
  </section>;
}
