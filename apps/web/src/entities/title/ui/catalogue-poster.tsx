import "./catalogue-poster.scss";
import { CardImage } from "@/shared/ui/skeleton/card-image";
export function CataloguePoster({path}:{path?:string|null}) {
  return path
    ? <CardImage className="catalogue-poster" src={"https://image.tmdb.org/t/p/w500"+path} width={500} height={750} alt="" unoptimized />
    : <div className="catalogue-poster" aria-hidden="true" />;
}
