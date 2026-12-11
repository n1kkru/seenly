import { Text } from "@/shared/ui/text/text";
import { Title } from "@/shared/ui/title/title";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/shared/i18n/navigation";
import { auth, signOut } from "@/features/auth/server";
import { Button } from "@/shared/ui/button";

export default async function MePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("profile");
  const session = await auth();
  const account = await getTranslations("account");
  const nav = await getTranslations("settings");

  return (
    <div className="flex flex-col gap-4">
      <Title tag="h1" size="28">{t("title")}</Title>
      {session?.user ? <>
        <Text>{session.user.name}</Text>
        <Text>{session.user.email}</Text>
        <form action={async () => {
          "use server";
          await signOut({ redirectTo: locale === "en" ? "/en" : "/" });
        }}>
          <Button type="submit" variant="outline"><Text tag="span">{account("signOut")}</Text></Button>
        </form>
      </> : <Link href="/login" className="text-accent underline"><Text tag="span">{account("entry")}</Text></Link>}
      <Link href="/settings" className="text-sm text-accent underline">
        <Text tag="span">{nav("title")}</Text>
      </Link>
    </div>
  );
}
