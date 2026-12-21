import "server-only";
import { samples, sampleEpisodes } from "./catalogue-samples";

export type Kind = "movie" | "tv";
export type Title = {
  runtime?: number | null;
  episode_run_time?: number[];
  status?: string;
  last_episode_to_air?: { air_date: string | null } | null;
  last_air_date?: string | null;
  production_countries?: { iso_3166_1: string; name: string }[];
  id: number; media_type?: string; title?: string; original_title?: string; name?: string; original_name?: string;
  poster_path?: string | null; backdrop_path?: string | null; release_date?: string; first_air_date?: string; overview?: string;
  vote_average?: number; vote_count?: number; genres?: {name:string}[]; credits?: {cast:{name:string}[]};
  videos?: {results:{type:string; site:string; key:string}[]}; seasons?: {season_number:number; episode_count?:number; name:string; air_date?:string | null}[];
};
export type Episode = {episode_number:number; runtime?:number | null; still_path?:string | null; name:string; air_date:string | null};
export const displayName = (item: Title) => item.title || item.name || item.original_title || item.original_name || "—";
export const year = (item:Title) => (item.release_date || item.first_air_date || "").slice(0,4);
export const isPreview = () => !process.env.TMDB_ACCESS_TOKEN?.trim();

async function request<T>(path:string, locale:string, params:Record<string,string> = {}):Promise<T | null> {
  const url = new URL("https://api.themoviedb.org/3/" + path);
  url.search = new URLSearchParams({language:locale === "ru" ? "ru-RU" : "en-US", ...params}).toString();
  const credential = process.env.TMDB_ACCESS_TOKEN?.trim();
  if (!credential) throw new Error("Missing TMDB credentials");
  const headers = new Headers();
  if (/^[a-f0-9]{32}$/i.test(credential)) {
    url.searchParams.set("api_key", credential);
  } else {
    headers.set("Authorization", "Bearer " + credential);
  }
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(10000), next:{revalidate:3600},
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("TMDB unavailable: " + response.status);
  return response.json();
}
export async function searchTitles(query:string, locale:string):Promise<Title[]> {
  if (isPreview()) {
    const ids = new Set([...samples("ru"), ...samples("en")].filter(x => displayName(x).toLowerCase().includes(query.toLowerCase())).map(x=>x.id));
    return samples(locale).filter(x=>ids.has(x.id));
  }
  const data = await request<{results:Title[]}>("search/multi",locale,{query,include_adult:"true"});
  return (data?.results ?? []).filter(x=>x.media_type==="movie" || x.media_type==="tv");
}
export function getTitle(kind:Kind,id:number,locale:string):Promise<Title|null> {
  if (isPreview()) return Promise.resolve(samples(locale).find(x=>x.id===id && x.media_type===kind) ?? null);
  return request(kind+"/"+id,locale,{append_to_response:"credits,videos"});
}
export async function getEpisodes(id:number,season:number,locale:string):Promise<Episode[]> {
  if (isPreview()) return sampleEpisodes(season,locale);
  const data = await request<{episodes:Episode[]}>("tv/"+id+"/season/"+season,locale);
  return data?.episodes ?? [];
}
