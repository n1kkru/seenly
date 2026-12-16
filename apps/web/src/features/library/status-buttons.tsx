"use client";

import { useState, useTransition } from "react";
import { MOVIE_STATUSES, TV_STATUSES, type UserTitleStatus } from "@seenly/shared";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/shared/i18n/navigation";
import type { Kind } from "@/entities/title/api/tmdb";
import { updateTracker } from "./actions";
import "./status-buttons.scss";

export type Membership = UserTitleStatus | null;

type Props = {
  id: number;
  kind: Kind;
  status: Membership;
  signedIn: boolean;
  compact?: boolean;
};

export function StatusButtons({ id, kind, status, signedIn, compact }: Props) {
  const t = useTranslations("lists");
  const locale = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);
  const options = kind === "tv" ? TV_STATUSES : MOVIE_STATUSES;
  const extra = status === "WATCHING" || status === "DROPPED";

  function choose(value: Membership) {
    if (!signedIn) return router.push("/login");
    setFailed(false);
    startTransition(async () => {
      try {
        const result = await updateTracker({ kind, id, locale }, { action: "status", status: value === status ? null : value });
        if (result === "login") router.push("/login");
        setFailed(result === "error");
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <div className={compact ? "list-actions is-compact" : "list-actions"} aria-busy={pending}>
      {(compact ? MOVIE_STATUSES : options).map(value => {
        const active = status === value;
        const label = t(value);
        return (
          <button type="button" key={value} aria-pressed={active} disabled={pending}
            aria-label={label} title={active ? t("remove") : label}
            onClick={() => choose(value)}>
            {(value === "WATCHED" || value === "WANT") && <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {value === "WATCHED" ? <path d="m4 12 5 5L20 6" /> :
                <path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z" fill={active ? "currentColor" : "none"} />}
            </svg>}
            <span>{label}</span>
          </button>
        );
      })}
      {compact && kind === "tv" && <label className="list-actions__more" data-active={Boolean(extra)}>
        <span aria-hidden="true">•••</span>
        <select aria-label={t("status")} value={status ?? ""} disabled={pending}
          onChange={event => choose((event.target.value || null) as Membership)}>
          <option value="">{status ? t("remove") : t("status")}</option>
          {options.map(value => <option key={value} value={value}>{t(value)}</option>)}
        </select>
      </label>}
      {failed && <span role="alert">{t("error")}</span>}
    </div>
  );
}
