import { CardImage } from "@/shared/ui/skeleton/card-image";
import { Link } from "@/shared/i18n/navigation";
import "./card-trailer.scss";

type Props = {
  id: number;
  name: string;
  image?: string | null;
  url: string;
  date: string;
  dateLabel: string;
  playLabel: string;
};

export function CardTrailer({ id, name, image, url, date, dateLabel, playLabel }: Props) {
  return <li className="card-trailer">
    <a className="card-trailer__preview" href={url} target="_blank" rel="noopener noreferrer" aria-label={playLabel}>
      {image && <CardImage className="card-trailer__image" fill unoptimized src={"https://image.tmdb.org/t/p/w780" + image} alt="" />}
      <span className="card-trailer__play" aria-hidden="true">▶</span>
    </a>
    <Link className="card-trailer__name" href={"/title/movie/" + id}>{name}</Link>
    <time className="card-trailer__date" dateTime={date}>{dateLabel}</time>
  </li>;
}
