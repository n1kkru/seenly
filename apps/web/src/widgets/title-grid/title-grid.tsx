import { getTranslations } from "next-intl/server";
import type { Kind } from "@/entities/title/api/tmdb";
import { CataloguePoster } from "@/entities/title/ui/catalogue-poster";
import { StatusButtons, type Membership } from "@/features/library/status-buttons";
import { Link } from "@/shared/i18n/navigation";
import "./title-grid.scss";

export type Card = {
  id: number;
  kind: Kind;
  name: string;
  year?: string | number | null;
  poster?: string | null;
  score?: number | null;
  rating?: number | null;
  watched?: number;
  status: Membership;
};

export async function TitleGrid({ items, signedIn }: { items: Card[]; signedIn: boolean }) {
  const t = await getTranslations("catalogue");
  const lists = await getTranslations("lists");
  return (
    <ul className="title-grid">
      {items.map(({ kind, id, name, year, poster, score, status, rating, watched }) => (
        <li key={kind + id} className="title-card">
          <div className="title-card__art">
            <CataloguePoster path={poster} />
            {!poster && <span className="title-card__fallback" aria-hidden="true">{name}</span>}
            {score != null && score > 0 && (
              <span className="title-card__score" title={t("score")}>
                <span aria-hidden="true">★</span> {score.toFixed(1)}
              </span>
            )}
          </div>
          <Link className="title-card__link" href={"/title/" + kind + "/" + id}>{name}</Link>
          <p className="title-card__meta">{[t(kind), year].filter(Boolean).join(" · ")}</p>
          {status && <p className="title-card__meta">{lists(status)}{rating ? " · " + rating + "/10" : ""}</p>}
          {!!watched && <p className="title-card__meta">{lists("watchedCount", { count: watched })}</p>}
          <StatusButtons compact kind={kind} id={id} signedIn={signedIn} status={status} />
        </li>
      ))}
    </ul>
  );
}
