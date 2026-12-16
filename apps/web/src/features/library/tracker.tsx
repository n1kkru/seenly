"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/shared/i18n/navigation";
import type { Episode } from "@/entities/title/api/tmdb";
import { updateTracker, type Target } from "./actions";
import "./tracker.scss";

export function useTrackerChange(target: Omit<Target, "locale">) {
  const locale = useLocale();
  const [pending, start] = useTransition();
  const [failed, setFailed] = useState(false);
  const router = useRouter();
  function save(change: Parameters<typeof updateTracker>[1]) {
    setFailed(false);
    start(async () => {
      try {
        const result = await updateTracker({ ...target, locale }, change);
        if (result === "login") router.push("/login");
        setFailed(result === "error");
      } catch {
        setFailed(true);
      }
    });
  }
  return { pending, failed, save };
}

export function Rating({ target, score, season, automatic }: {
  target: Omit<Target, "locale">; score: number | null; season?: number; automatic?: number | null;
}) {
  const t = useTranslations("lists");
  const { pending, failed, save } = useTrackerChange(target);
  const label = season === undefined ? t("rating") : t("seasonRating");
  return (
    <fieldset className="rating-picker" disabled={pending}>
      <legend>{label} {score ? score + "/10" : automatic ? t("average", { score: automatic }) : ""}</legend>
      <div>
        {Array.from({ length: 10 }, (_, index) => index + 1).map(value => (
          <button key={value} aria-pressed={score === value}
            onClick={() => save({ action: "rating", score: value, season })}>{value}</button>
        ))}
      </div>
      {score && <button className="rating-picker__reset" onClick={() => save({ action: "rating", score: null, season })}>
        {automatic ? t("resetAverage") : t("clearRating")}
      </button>}
      {failed && <p role="alert">{t("error")}</p>}
    </fieldset>
  );
}

type Watch = { episodeNumber: number };

export function EpisodeList({ target, tracking, season, episodes, watches, today }: {
  target: Omit<Target, "locale">; tracking: boolean; season: number; episodes: Episode[]; watches: Watch[]; today: string;
}) {
  const t = useTranslations("lists");
  const c = useTranslations("catalogue");
  const locale = useLocale();
  const { pending, failed, save } = useTrackerChange(target);
  const states = new Set(watches.map(w => w.episodeNumber));
  const seen = episodes.filter(e => states.has(e.episode_number)).length;
  const next = episodes.find(e => !states.has(e.episode_number) && (!e.air_date || e.air_date <= today));
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" });
  return (
    <div className="episode-tracker">
      {(tracking || watches.length > 0) && <>
        <div className="episode-tracker__summary">
          <strong>{t("progress", { seen, total: episodes.length })}</strong>
          {tracking && next && <button disabled={pending}
            onClick={() => save({ action: "episode", season, episode: next.episode_number, state: "seen" })}>
            {t("next", { number: next.episode_number })}
          </button>}
        </div>
        <progress value={seen} max={episodes.length} aria-label={t("seasonProgress")} />
      </>}
      {failed && <p role="alert">{t("error")}</p>}
      <ol className="episodes">
        {episodes.map(({ episode_number: number, name, air_date: airDate }) => {
          const state = states.has(number) ? "seen" : undefined;
          const future = airDate && airDate > today;
          return (
            <li key={number} data-state={state}>
              <div>
                <small>{c("episode")} {number} · {airDate
                  ? <time dateTime={airDate}>{date.format(new Date(airDate))}</time>
                  : t("noDate")}</small>
                <strong>{name}</strong>
              </div>
              {tracking && !future ? (
                <div role="group" aria-label={c("episode") + " " + number}>
                  <button disabled={pending} aria-pressed={Boolean(state)}
                    onClick={() => save({ action: "episode", season, episode: number, state: state ? null : "seen" })}>
                    {t("seen")}
                  </button>
                </div>
              ) : <small>{future ? t("upcoming") : state ? t(state) : ""}</small>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
