"use client";

import { isStatusAllowedForType, type UserTitleStatus } from "@seenly/shared";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import type { Kind } from "@/entities/title/api/tmdb";
import type { Membership } from "@/features/library/status-buttons";
import { useTrackerChange } from "@/features/library/tracker";
import { useRouter } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button/button";
import "./card-status.scss";

const options: UserTitleStatus[] = ["WATCHED", "WANT", "WATCHING", "DROPPED"];

const icons = {
  NONE: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="3" />,
  WANT: <path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z" />,
  WATCHED: <path d="m4 12 5 5L20 6" />,
  WATCHING: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" /></>,
  DROPPED: <><circle cx="12" cy="12" r="9" /><path d="M8 16a5 5 0 0 1 8 0M9 10h.01M15 10h.01" /></>,
};

function StatusIcon({ status }: { status: Membership }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true">
      {icons[status ?? "NONE"]}
    </svg>
  );
}

export function CardStatus({ kind, id, name, status, rating, signedIn }: {
  kind: Kind; id: number; name: string; status: Membership; rating?: number | null; signedIn: boolean;
}) {
  const t = useTranslations("lists");
  const router = useRouter();
  const { pending, failed, save } = useTrackerChange({ kind, id });
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const visibleRating = status === "WATCHED" ? rating : null;
  const label = status ? t(status) + (visibleRating ? ` · ${visibleRating}/10` : "") : t("status");

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus();
  }

  function choose(value: Membership) {
    close();
    if (!signedIn) return router.push("/login");
    if (value !== status) save({ action: "status", status: value });
  }

  return (
    <div className="card-status" ref={root} aria-busy={pending}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
      onKeyDown={event => { if (open && event.key === "Escape") { event.stopPropagation(); close(); } }}>
      <Button ref={trigger} variant="custom" className={`card-status__trigger card-status_variant_${status?.toLowerCase() ?? "none"}`}
        aria-label={`${label} · ${name}`} title={label} aria-expanded={open} aria-controls={open ? menuId : undefined}
        aria-busy={pending} disabled={pending} onClick={() => setOpen(!open)}>
        <span className="card-status__value">
          {visibleRating ? <span className="card-status__rating" aria-hidden="true">{visibleRating}</span> : <StatusIcon status={status} />}
        </span>
        <span className="card-status__more"><StatusIcon status={null} /></span>
      </Button>
      {open && (
        <div className="card-status__menu" id={menuId} role="group" aria-label={t("status")}>
          {options.filter(value => isStatusAllowedForType(kind === "tv" ? "TV" : "MOVIE", value)).map(value => (
            <Button key={value} variant="custom" className="card-status__option" aria-pressed={status === value}
              onClick={() => choose(value)}>
              <span className={`card-status__symbol card-status_variant_${value.toLowerCase()}`}><StatusIcon status={value} /></span>
              <span>{t(value)}</span>
            </Button>
          ))}
          {status && <Button variant="custom" className="card-status__remove" onClick={() => choose(null)}>{t("remove")}</Button>}
        </div>
      )}
      {failed && <p className="card-status__error" role="alert">{t("error")}</p>}
    </div>
  );
}
