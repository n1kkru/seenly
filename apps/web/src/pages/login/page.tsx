import { Text } from "@/shared/ui/text/text";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { auth, testPasswordEnabled, yandexConfigured } from "@/features/auth/server";
import { PasswordForm } from "@/features/auth/password-form";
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
    <PasswordForm enabled={testPasswordEnabled}>
      {error && <Text role="alert">{t("error")}</Text>}
      <SignInButton label={t("continue")} locale={locale} />
      {!yandexConfigured && <Text color="secondary">{t("unavailable")}</Text>}
    </PasswordForm>
  );
}
