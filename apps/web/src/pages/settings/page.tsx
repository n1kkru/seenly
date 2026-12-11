import { Text } from "@/shared/ui/text/text";
import { Title } from "@/shared/ui/title/title";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ThemeToggle } from "@/shared/theme/theme-toggle";
import { Link } from "@/shared/i18n/navigation";

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("settings");

  return (
    <div className="flex flex-col gap-6">
      <Title tag="h1" size="28">{t("title")}</Title>
      <ThemeToggle label={t("theme")} />
      <div className="flex gap-3 text-sm">
        <Text tag="span">{t("language")}</Text>
        <Link href="/" locale="ru">
          <Text tag="span">RU</Text>
        </Link>
        <Link href="/" locale="en">
          <Text tag="span">EN</Text>
        </Link>
      </div>
      <Text size="14" color="secondary">{t("privacy")}</Text>
    </div>
  );
}
