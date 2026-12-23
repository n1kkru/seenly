import { CardImage } from "@/shared/ui/skeleton/card-image";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { loadCollections, type CollectionScope } from "../model/load-collections";
import { Link } from "@/shared/i18n/navigation";
import { Title } from "@/shared/ui/title/title";
import { CollectionForm } from "./collection-form";
import "./collections.scss";

export async function Collections({ userId, library = false, target, children, className }: CollectionScope & { className?: string; children?: ReactNode }) {
  const t = await getTranslations("collections");
  const collections = await loadCollections({ userId, library, target }, await getLocale());
  return <section className={className ? "collections " + className : "collections"}>
    {children ?? <>
      <Title>{t("heading")}</Title>
      {userId ? <CollectionForm action="create" /> : <Link href="/login">{t("login")}</Link>}
    </>}
    {!collections.length && <p>{t(target ? "emptyTitle" : "empty")}</p>}
    <div className="collections__items">
      {collections.map(list => {
        const { mine, posters } = list;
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
              const { name } = title;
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
            : list.saved ? "unsave" : "save"} />}
        </article>;
      })}
    </div>
    {!target && !library && userId && <Link href="/library?list=collections">{t("all")} →</Link>}
  </section>;
}
