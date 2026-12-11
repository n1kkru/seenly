"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle({ label }: { label: string }) {
  const { theme, setTheme } = useTheme();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  if (!ready) {
    return (
      <p className="text-sm text-muted">
        {label}
      </p>
    );
  }

  return (
    <label className="flex flex-col gap-2 text-sm">
      {label}
      <select
        className="rounded-lg border border-black/15 bg-background px-3 py-2 dark:border-white/15"
        value={theme}
        onChange={(event) => setTheme(event.target.value)}
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  );
}
