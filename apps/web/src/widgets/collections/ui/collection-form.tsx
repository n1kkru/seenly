"use client";

import { useActionState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { changeCollection } from "@/features/library/collections";
import { Button } from "@/shared/ui/button/button";

export function CollectionForm({ action, id = "", children, label }: {
  action: "create" | "save" | "unsave" | "publish" | "hide" | "add" | "remove";
  id?: string;
  children?: ReactNode;
  label?: string;
}) {
  const t = useTranslations("collections");
  const [state, submit, pending] = useActionState(changeCollection, "");
  return <form className="collection-form" action={submit}>
    <input type="hidden" name="action" value={action} />
    <input type="hidden" name="collection" value={id} />
    {children}
    {(action === "create" || (action === "add" && !id)) &&
      <input name="name" required maxLength={80} pattern=".*\S.*" placeholder={t("name")} aria-label={t("name")} />}
    <Button type="submit" variant={action === "remove" ? "text" : "outline"} disabled={pending} aria-label={label}>
      {pending ? "…" : t(action)}
    </Button>
    {state === "error" && <span role="alert">{t("error")}</span>}
    {state === "done" && (action === "create" || (action === "add" && !id)) && <span role="status">{t("done")}</span>}
  </form>;
}
