import "server-only";
import { samples, sampleEpisodes } from "./catalogue-samples";

export type Kind = "movie" | "tv";
export type Title = {
  runtime?: number | null;
  episode_run_time?: number[];
  status?: string;
  next_episode_to_air?: { season_number: number; episode_number: number; air_date: string | null } | null;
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
type SearchOptions = { q: string; type: Kind | "all"; year: string; page: number };

export async function searchTitles({ q, type, year: releaseYear, page }: SearchOptions, locale: string): Promise<{ results: Title[]; pages: number }> {
  if (isPreview()) {
    const ids = new Set([...samples("ru"), ...samples("en")]
      .filter(item => displayName(item).toLowerCase().includes(q.toLowerCase())).map(item => item.id));
    const results = samples(locale).filter(item => ids.has(item.id) && (type === "all" || item.media_type === type)
      && (!releaseYear || year(item) === releaseYear));
    return { results, pages: 1 };
  }

  async function load(kind: Kind | "multi") {
    const params: Record<string, string> = { page: String(page) };
    if (q) {
      params.query = q;
      params.include_adult = "true";
    } else {
      params.sort_by = "popularity.desc";
    }
    if (releaseYear) params[kind === "movie" ? "primary_release_year" : "first_air_date_year"] = releaseYear;
    const path = (q ? "search/" : "discover/") + kind;
    const data = await request<{ results: Title[]; total_pages: number }>(path, locale, params);
    const results = (data?.results ?? [])
      .map(item => kind === "multi" ? item : { ...item, media_type: kind })
      .filter(item => (item.media_type === "movie" || item.media_type === "tv")
        && (!releaseYear || year(item) === releaseYear));
    return { results, pages: Math.min(500, data?.total_pages ?? 0) };
  }

  if (type !== "all") return load(type);
  if (q && !releaseYear) return load("multi");

  // Multi-search cannot constrain both movie and TV premiere years.
  const [movies, shows] = await Promise.all([load("movie"), load("tv")]);
  const results: Title[] = [];
  for (let i = 0; i < Math.max(movies.results.length, shows.results.length); i++) {
    if (movies.results[i]) results.push(movies.results[i]);
    if (shows.results[i]) results.push(shows.results[i]);
  }
  return { results, pages: Math.max(movies.pages, shows.pages) };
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

export async function discover(kind: Kind, locale: string, upcoming = false) {
  if (isPreview()) return [];
  const date = kind === "movie" ? "primary_release_date" : "first_air_date";
  const now = Date.now();
  const day = (offset: number) => new Date(now + offset * 86400000).toISOString().slice(0, 10);
  const from = day(upcoming ? 1 : -29);
  const to = day(upcoming ? 180 : 0);
  const data = await request<{ results: Title[] }>("discover/" + kind, locale, {
    [date + ".gte"]: from, [date + ".lte"]: to, sort_by: "popularity.desc",
  });
  return (data?.results ?? []).filter(item => {
    const released = kind === "movie" ? item.release_date : item.first_air_date;
    return released && released >= from && released <= to;
  });
}

export async function movieTrailer(id: number, locale: string) {
  const data = await request<NonNullable<Title["videos"]>>("movie/" + id + "/videos", locale, {
    include_video_language: locale === "ru" ? "ru,en" : "en",
  });
  return data?.results.find(v => v.type === "Trailer" && v.site === "YouTube" && /^[\w-]+$/.test(v.key))?.key;
}
