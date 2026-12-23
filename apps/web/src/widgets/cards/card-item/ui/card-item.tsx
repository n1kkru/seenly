import { getTranslations } from "next-intl/server";
import type { Card } from "../model/card";
import { CataloguePoster } from "@/entities/title/ui/catalogue-poster";
import { Link } from "@/shared/i18n/navigation";
import { CardStatus } from "@/widgets/cards/card-status";
import "./card-item.scss";

export async function CardItem({ item, signedIn, from }: { item: Card; signedIn: boolean; from?: string }) {
  const t = await getTranslations("catalogue");
  const { kind, id, name, year, poster, score, status, rating } = item;

  return (
    <li className="title-card">
      <div className="title-card__art">
        <CataloguePoster path={poster} />
        {!poster && <span className="title-card__fallback" aria-hidden="true">{name}</span>}
        {score != null && score > 0 && (
          <span className="title-card__score" title={t("score")}>
            <span aria-hidden="true">★</span> {score.toFixed(1)}
          </span>
        )}
      </div>
      <Link className="title-card__link" href={{ pathname: "/title/" + kind + "/" + id, query: from ? { from } : {} }}>{name}</Link>
      <p className="title-card__meta">{[t(kind), year].filter(Boolean).join(" · ")}</p>
      <CardStatus kind={kind} id={id} name={name} signedIn={signedIn} status={status} rating={rating} />
    </li>
  );
}
