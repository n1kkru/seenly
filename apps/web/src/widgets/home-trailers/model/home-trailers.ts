import { discover, displayName, movieTrailer } from "@/entities/title/api/tmdb";

export async function loadTrailers(locale: string) {
  const films = await discover("movie", locale, true).catch(() => []);
  const trailers = await Promise.all(films.slice(0, 8).map(async film => {
    if (!film.release_date) return null;
    const key = await movieTrailer(film.id, locale).catch(() => null);
    if (!key) return null;
    return {
      id: film.id,
      name: displayName(film),
      image: film.backdrop_path || film.poster_path,
      date: film.release_date,
      url: "https://www.youtube.com/watch?v=" + key,
    };
  }));
  return trailers.filter(item => item !== null).slice(0, 6);
}
