import { CardImage } from "@/shared/ui/skeleton/card-image";
import { getLocale, getTranslations } from "next-intl/server";
import { prisma } from "@seenly/db";
import type { Kind } from "@/entities/title/api/tmdb";
import { Link } from "@/shared/i18n/navigation";
import { Title } from "@/shared/ui/title/title";
import { CollectionForm } from "./collection-form";
import "./collections.scss";

export async function Collections({ userId, library = false }: { userId?: string; library?: boolean }) {
  const t = await getTranslations("collections");
  return <section className="collections">
    <Title>{t("heading")}</Title>
    {userId ? <CollectionForm action="create" /> : <Link href="/login">{t("login")}</Link>}
    <CollectionItems userId={userId} library={library} />
    {!library && userId && <Link href="/library?list=collections">{t("all")} →</Link>}
  </section>;
}

export async function CollectionItems({ userId, library, target }: {
  userId?: string; library?: boolean; target?: { kind: Kind; tmdbId: number };
}) {
  const t = await getTranslations("collections");
  const locale = await getLocale();
  const owned = userId ? { ownerId: userId } : null;
  const published = { published: true, titles: { some: {} } };
  const visible = owned ? { OR: [owned, library ? { published: true, savedBy: { some: { id: userId } } } : published] } : published;
  const collections = await prisma.collection.findMany({
    where: target ? { AND: [visible, { titles: { some: {
      tmdbId: target.tmdbId, type: target.kind === "movie" ? "MOVIE" : "TV",
    } } }] } : visible,
    orderBy: { updatedAt: "desc" },
    take: library || target ? undefined : 12,
    select: {
      id: true, name: true, ownerId: true, published: true,
      savedBy: userId ? { where: { id: userId }, select: { id: true } } : false,
      titles: { select: { id: true, type: true, tmdbId: true, posterPath: true, titleRu: true, titleEn: true, originalTitle: true, year: true } },
    },
  });
  return <>
    {!collections.length && <p>{t(target ? "emptyTitle" : "empty")}</p>}
    <div className="collections__items">
      {collections.map(list => {
        const mine = list.ownerId === userId;
        const posters = list.titles.filter(title => title.posterPath).slice(0, 4);
        return <article key={list.id}>
          <details>
            <summary>
              {list.name} · {list.titles.length}
              {!!posters.length && <span className="collections__preview">
                {posters.map(title => <CardImage key={title.id} src={"https://image.tmdb.org/t/p/w185" + title.posterPath}
                  width={92} height={138} alt="" unoptimized />)}
              </span>}
            </summary>
            {list.titles.map(title => {
              const name = (locale === "ru" && title.titleRu) || title.titleEn || title.originalTitle;
              return <div key={title.id}>
                <Link href={"/title/" + title.type.toLowerCase() + "/" + title.tmdbId}>
                  {name}{title.year && " · " + title.year}
                </Link>
                {mine && <CollectionForm action="remove" id={list.id} label={t("removeTitle", { name })}>
                  <input type="hidden" name="title" value={title.id} />
                </CollectionForm>}
              </div>;
            })}
            {mine && <Link href="/search">{t("find")}</Link>}
          </details>
          {mine && <small>{list.published ? t("public") : t("private")}</small>}
          {userId && <CollectionForm id={list.id} action={mine ? (list.published ? "hide" : "publish")
            : list.savedBy?.length ? "unsave" : "save"} />}
        </article>;
      })}
    </div>
  </>;
}
