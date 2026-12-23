import { getTranslations } from "next-intl/server";
import { Slider } from "@/shared/ui/slider/slider";
import { CardTrailer } from "@/widgets/cards/card-trailer";
import { loadTrailers } from "../model/home-trailers";
import "./home-trailers.scss";

export async function HomeTrailers({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const trailers = await loadTrailers(locale);
  const date = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

  return <Slider title={t("trailers")} className="home-trailers" autoPlay>
    {!trailers.length && <li className="home-trailers__empty">{t("noTrailers")}</li>}
    {trailers.map(item => (
      <CardTrailer key={item.id} {...item} dateLabel={date.format(new Date(item.date))}
        playLabel={t("play", { name: item.name })} />
    ))}
  </Slider>;
}
