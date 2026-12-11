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
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      <ThemeToggle label={t("theme")} />
      <div className="flex gap-3 text-sm">
        <span>{t("language")}</span>
        <Link href="/" locale="ru">
          RU
        </Link>
        <Link href="/" locale="en">
          EN
        </Link>
      </div>
      <p className="text-sm text-muted">{t("privacy")}</p>
    </div>
  );
}
