"use client";

import { useActionState, useState, type MouseEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button/button";
import { updateProfileAction } from "./profile-action";
import { changePasswordAction } from "./password-action";

export function ProfileLanguageLinks() {
  const locale = useLocale();
  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    // next-intl synchronizes the locale cookie before the document and theme reload.
    event.preventDefault();
    window.location.assign(event.currentTarget.href);
  }
  return (
    <div>
      <Link href="/me" locale="ru" aria-current={locale === "ru" ? "page" : undefined} onClick={navigate}>Русский</Link>
      <Link href="/me" locale="en" aria-current={locale === "en" ? "page" : undefined} onClick={navigate}>English</Link>
    </div>
  );
}

export function ProfileFields({ name, username }: { name: string; username: string }) {
  const t = useTranslations("settings");
  const [result, action, pending] = useActionState(updateProfileAction, "");
  const [displayName, setDisplayName] = useState(name);
  const [login, setLogin] = useState(username);

  return (
    <form className="account-page__form" action={action} aria-busy={pending}>
      <label>{t("name")}
        <input name="name" autoComplete="name" required maxLength={80} value={displayName}
          onChange={event => setDisplayName(event.target.value)} />
      </label>
      <label>{t("username")}
        <input name="username" autoComplete="username" autoCapitalize="none" required minLength={3} maxLength={32}
          pattern="[a-zA-Z0-9_\-]{3,32}" value={login} onChange={event => setLogin(event.target.value.toLowerCase())} />
      </label>
      <p>{t("usernameRules")}</p>
      {result && <p role={result === "saved" ? "status" : "alert"}>{t(result)}</p>}
      <Button type="submit" disabled={pending}>{t("save")}</Button>
    </form>
  );
}

export function ChangePasswordForm() {
  const t = useTranslations("settings");
  const [result, action, pending] = useActionState(changePasswordAction, "");
  return (
    <form className="account-page__form" action={action} aria-busy={pending}>
      <label>{t("currentPassword")}
        <input type="password" name="currentPassword" autoComplete="current-password" required minLength={12} maxLength={128} />
      </label>
      <label>{t("newPassword")}
        {/* Password managers may add aria-autocomplete before React hydrates. */}
        <input type="password" name="newPassword" autoComplete="new-password" suppressHydrationWarning required minLength={12} maxLength={128} />
      </label>
      <label>{t("confirmPassword")}
        <input type="password" name="confirmPassword" autoComplete="new-password" required minLength={12} maxLength={128} />
      </label>
      <p>{t("passwordRules")}</p>
      {result && <p role={result === "saved" ? "status" : "alert"}>{t(result)}</p>}
      <Button type="submit" disabled={pending}>{t("changePassword")}</Button>
    </form>
  );
}
