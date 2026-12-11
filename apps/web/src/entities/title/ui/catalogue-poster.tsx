import "./catalogue-poster.scss";
import Image from "next/image";
export function CataloguePoster({path}:{path?:string|null}) {
  return path
    ? <Image className="catalogue-poster" src={"https://image.tmdb.org/t/p/w500"+path} width={500} height={750} alt="" unoptimized />
    : <div className="catalogue-poster" aria-hidden="true" />;
}
