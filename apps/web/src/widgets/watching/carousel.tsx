"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { useTrackerChange } from "@/features/library/tracker";

export type Series = { id: number; name: string; image: string | null };

export function Carousel({ children, count }: { children: ReactNode; count: number }) {
  const t = useTranslations("lists");
  const rail = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setOverflow(el.scrollWidth > el.clientWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, [count]);

  function move(direction: number) {
    const el = rail.current;
    if (!el) return;
    const end = el.scrollWidth - el.clientWidth;
    const step = (el.firstElementChild?.clientWidth ?? 0) + parseFloat(getComputedStyle(el).columnGap);
    const wrap = direction > 0 ? el.scrollLeft >= end - 1 : el.scrollLeft < 1;
    el.scrollTo({ left: wrap ? (direction > 0 ? 0 : end) : el.scrollLeft + step * direction });
  }
  return <section className="watching" aria-label={t("WATCHING")}>
    <header>
      <h2>{t("WATCHING")}</h2>
      {count > 1 && overflow && <>
        <button aria-label={t("previousSlide")} onClick={() => move(-1)}>‹</button>
        <button aria-label={t("nextSlide")} onClick={() => move(1)}>›</button>
      </>}
    </header>
    <div ref={rail} className="watching__rail">{children}</div>
  </section>;
}

export function Slide({ series, image, season, episode, description, future }: {
  series: Series; image?: string | null; season?: number; episode?: number; description: string; future?: string;
}) {
  const t = useTranslations("lists");
  const locale = useLocale();
  const { pending, failed, save } = useTrackerChange({ kind: "tv", id: series.id });
  const path = image || series.image;
  const label = season && episode ? t("episodeLabel", { season, episode }) : "";
  return <article className="watching__slide">
    {path && <Image fill unoptimized src={"https://image.tmdb.org/t/p/w780" + path} alt="" />}
    <Link href={{ pathname: "/title/tv/" + series.id, query: season ? { season } : {} }}>
      <h3>{series.name}</h3>
      {label && <small>{label}</small>}
      <p>{description}</p>
      {future && <time dateTime={future}>{new Date(future).toLocaleDateString(locale, { timeZone: "UTC" })}</time>}
    </Link>
    {season && episode && !future && <button disabled={pending} title={t("seen")}
      aria-label={t("seen") + " · " + series.name + " · " + label}
      onClick={() => save({ action: "episode", season, episode, state: "seen" })}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <path d="m5 12 4 4L19 6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>}
    {failed && <span role="alert">{t("error")}</span>}
  </article>;
}
