import { getTranslations } from "next-intl/server";
import { Slider } from "@/shared/ui/slider/slider";
import { CardItem } from "@/widgets/cards/card-item";
import { loadReleases } from "../model/load-releases";
import "./home-releases.scss";

export async function HomeReleases({ locale }: { locale: string }) {
  const t = await getTranslations("home");
  const { cards, signedIn } = await loadReleases(locale);
  return <Slider title={t("releases")} className="home-releases" autoPlay>
    {cards.length ? cards.map(item => <CardItem key={item.kind + item.id} item={item} signedIn={signedIn} />)
      : <li>{t("noReleases")}</li>}
  </Slider>;
}
