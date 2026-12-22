import { getTranslations } from "next-intl/server";
import { discover, displayName, year, type Kind, type Title } from "@/entities/title/api/tmdb";
import { loadMemberships } from "@/features/library/read";
import { Slider } from "@/shared/ui/slider/slider";
import { CardItem } from "@/widgets/cards/card-item/card-item";

export async function Releases({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const [movies, shows] = await Promise.all([
    discover("movie", locale).catch(() => []),
    discover("tv", locale).catch(() => []),
  ]);
  const items: { kind: Kind; item: Title }[] = [];
  for (let i = 0; i < 6; i++) {
    if (movies[i]) items.push({ kind: "movie", item: movies[i] });
    if (shows[i]) items.push({ kind: "tv", item: shows[i] });
  }
  const { signedIn, memberships } = await loadMemberships(items.map(({ item }) => item.id));
  const cards = items.map(({ kind, item }) => {
    const membership = memberships.get(kind + "/" + item.id);
    return {
      kind, id: item.id, name: displayName(item), year: year(item), poster: item.poster_path,
      score: item.vote_count ? item.vote_average : null, status: membership?.status ?? null,
      rating: membership?.rating,
    };
  });
  return <Slider title={t("releases")} className="home-releases" autoPlay>
    {cards.length ? cards.map(item => <CardItem key={item.kind + item.id} item={item} signedIn={signedIn} />)
      : <li>{t("noReleases")}</li>}
  </Slider>;
}
