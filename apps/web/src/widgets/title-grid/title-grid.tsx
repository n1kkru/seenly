import { CardItem, type Card } from "@/widgets/cards/card-item/card-item";
import "./title-grid.scss";

export function TitleGrid({ items, signedIn }: { items: Card[]; signedIn: boolean }) {
  return (
    <ul className="title-grid">
      {items.map(item => (
        <CardItem key={item.kind + item.id} item={item} signedIn={signedIn} />
      ))}
    </ul>
  );
}
