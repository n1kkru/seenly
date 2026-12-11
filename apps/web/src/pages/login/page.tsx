import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { auth, yandexConfigured } from "@/features/auth/server";
import { SignInButton } from "@/features/auth/sign-in-button";

export default async function LoginPage({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  if ((await auth())?.user) redirect(locale === "en" ? "/en/me" : "/me");
  const t = await getTranslations("account");
  const { error } = await searchParams;
  return (
    <section className="grid max-w-md gap-4">
      <h1 className="text-3xl font-semibold">{t("entry")}</h1>
      <p>{t("firstVisit")}</p>
      {error && <p role="alert">{t("error")}</p>}
      <SignInButton label={t("continue")} locale={locale} />
      {!yandexConfigured && <p className="text-muted">{t("unavailable")}</p>}
    </section>
  );
}
