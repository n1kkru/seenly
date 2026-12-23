import type { Title } from "./tmdb";

const names = (item: Title) => [item.title, item.name, item.original_title, item.original_name];
const parody = /порно[\s-]*пароди|\b(?:porn(?:o|ographic)?|xxx)[\s-]*parod(?:y|ies)\b/iu;

export function isPublicTitle(item: Title) {
  return !item.adult && !names(item).some(name => name && parody.test(name));
}

export const normalizeQuery = (text: string) => text.toLowerCase().replaceAll("ё", "е");

type Page = { results: Title[]; pages: number };

export async function rankedPage(query: string, page: number, load: (page: number) => Promise<Page>) {
  // Rank adjacent pages together so promoted titles don't reappear on the next page.
  const start = page % 2 ? page : page - 1;
  const first = await load(start);
  const second = start < first.pages ? (await load(start + 1)).results : [];
  const unique = new Map<string, Title>();
  for (const item of [...first.results, ...second]) {
    unique.set(item.media_type + "/" + item.id, item);
  }
  const q = normalizeQuery(query);
  const exact = (item: Title) => Number(names(item).some(name => name && normalizeQuery(name) === q));
  const ranked = [...unique.values()].sort((a, b) =>
    exact(b) - exact(a) || (b.vote_count ?? 0) - (a.vote_count ?? 0) ||
    (b.popularity ?? 0) - (a.popularity ?? 0));
  const split = first.results.length || ranked.length;
  const results = page === start ? ranked.slice(0, split) : ranked.slice(split);
  const pages = first.pages === start + 1 && ranked.length <= split ? start : first.pages;
  return { results, pages };
}
