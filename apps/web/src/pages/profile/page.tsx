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
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      {session?.user ? <>
        <p>{session.user.name}</p>
        <p>{session.user.email}</p>
        <form action={async () => {
          "use server";
          await signOut({ redirectTo: locale === "en" ? "/en" : "/" });
        }}>
          <Button type="submit" variant="outline">{account("signOut")}</Button>
        </form>
      </> : <Link href="/login" className="text-accent underline">{account("entry")}</Link>}
      <Link href="/settings" className="text-sm text-accent underline">
        {nav("title")}
      </Link>
    </div>
  );
}
