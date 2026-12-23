import { CardItem } from "@/widgets/cards/card-item";
import type { TitleGridProps } from "../model/types";
import "@/shared/styles/title-grid.scss";

export function TitleGrid({ items, signedIn, from }: TitleGridProps) {
  return (
    <ul className="title-grid">
      {items.map(item => (
        <CardItem key={item.kind + item.id} item={item} signedIn={signedIn} from={from} />
      ))}
    </ul>
  );
}
