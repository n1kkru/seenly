import { CardItem, type Card } from "@/widgets/cards/card-item/card-item";
import "./title-grid.scss";

export function TitleGrid({ items, signedIn, from }: { items: Card[]; signedIn: boolean; from?: string }) {
  return (
    <ul className="title-grid">
      {items.map(item => (
        <CardItem key={item.kind + item.id} item={item} signedIn={signedIn} from={from} />
      ))}
    </ul>
  );
}
