"use client";

import { Text } from "@/shared/ui/text/text";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

export function ThemeToggle({ label }: { label: string }) {
  const t = useTranslations("settings");
  const { theme, setTheme } = useTheme();
  const ready = useSyncExternalStore(subscribe, () => true, () => false);

  if (!ready) {
    return (
      <Text size="14" color="secondary">
        {label}
      </Text>
    );
  }

  return (
    <label className="flex flex-col gap-2 text-sm">
      <Text tag="span">{label}</Text>
      <select
        className="rounded-lg border border-black/15 bg-background px-3 py-2 dark:border-white/15"
        value={theme}
        onChange={(event) => setTheme(event.target.value)}
      >
        <option value="system">{t("system")}</option>
        <option value="light">{t("light")}</option>
        <option value="dark">{t("dark")}</option>
      </select>
    </label>
  );
}
