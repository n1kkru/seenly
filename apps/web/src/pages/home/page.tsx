import "./home.scss";
import { Watching } from "@/widgets/watching/watching";
import { Text } from "@/shared/ui/text/text";
import { Title } from "@/shared/ui/title/title";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/shared/i18n/navigation";
import { auth } from "@/features/auth/server";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const account = await getTranslations("account");
  const session = await auth();

  return (
    <div className="home-page">
      {session?.user?.id && <Watching userId={session.user.id} locale={locale} />}
      <Title tag="h1" size="34" className="tracking-tight">{t("headline")}</Title>
      <Text className="max-w-xl" color="secondary">{t("lead")}</Text>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/search"
          className="rounded-full border border-black/15 px-5 py-2.5 text-sm dark:border-white/15"
        >
          <Text tag="span">{t("ctaSearch")}</Text>
        </Link>
        <Link href={session?.user ? "/me" : "/login"} className="rounded-full bg-foreground px-5 py-2.5 text-sm text-background">
          <Text tag="span">{session?.user ? account("myAccount") : account("entry")}</Text>
        </Link>
      </div>
    </div>
  );
}
