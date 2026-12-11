import { getTranslations, setRequestLocale } from "next-intl/server";
import { auth } from "@/features/auth/server";
import { Link } from "@/shared/i18n/navigation";

export default async function LibraryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("library");
  const account = await getTranslations("account");
  const session = await auth();

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      {!session?.user && <>
        <p className="text-muted">{t("needAuth")}</p>
        <Link href="/login" className="text-accent underline">{account("entry")}</Link>
      </>}
    </div>
  );
}
