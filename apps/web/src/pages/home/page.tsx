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
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-semibold tracking-tight">{t("headline")}</h1>
      <p className="max-w-xl text-muted">{t("lead")}</p>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/search"
          className="rounded-full border border-black/15 px-5 py-2.5 text-sm dark:border-white/15"
        >
          {t("ctaSearch")}
        </Link>
        <Link href={session?.user ? "/me" : "/login"} className="rounded-full bg-foreground px-5 py-2.5 text-sm text-background">
          {session?.user ? account("myAccount") : account("entry")}
        </Link>
      </div>
    </div>
  );
}
