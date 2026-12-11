import { Text } from "@/shared/ui/text/text";
import { Title } from "@/shared/ui/title/title";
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
      <Title tag="h1" size="28">{t("title")}</Title>
      {!session?.user && <>
        <Text color="secondary">{t("needAuth")}</Text>
        <Link href="/login" className="text-accent underline"><Text tag="span">{account("entry")}</Text></Link>
      </>}
    </div>
  );
}
