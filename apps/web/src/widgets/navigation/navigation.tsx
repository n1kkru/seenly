"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/shared/i18n/navigation";
import "./navigation.scss";
import { Title } from "@/shared/ui/title/title";
import { Text } from "@/shared/ui/text/text";

const items = [
  { href: "/", key: "home" as const },
  { href: "/search", key: "search" as const },
  { href: "/library", key: "library" as const },
  { href: "/me", key: "profile" as const },
];

export function Navigation({ variant }: { variant: "sidebar" | "bottom" }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const sidebar = variant === "sidebar";
  const links = items.map(({ href, key }) => {
    const active = pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
    const base = sidebar ? "rounded-lg px-3 py-2 text-sm" : "py-3 text-center text-xs";
    const current = sidebar ? "bg-black/5 font-medium dark:bg-white/10" : "font-semibold";
    return (
      <Link key={href} href={href} aria-current={active ? "page" : undefined}
        className={base + " " + (active ? current : "text-muted")}>
        <Text tag="span">{t(key)}</Text>
      </Link>
    );
  });
  if (sidebar) {
    return (
      <aside className="navigation_sidebar">
        <Title>Seenly</Title>
        <nav className="mt-4 flex flex-col gap-1">{links}</nav>
      </aside>
    );
  }
  return <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 border-t border-black/10 bg-nav md:hidden dark:border-white/10">{links}</nav>;
}
