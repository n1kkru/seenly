import { isStatusAllowedForType, type UserTitleStatus } from "@seenly/shared";
import type { Kind } from "@/entities/title/api/tmdb";
import type { Membership } from "@/features/library/status-buttons";
import { useTrackerChange } from "@/features/library/tracker";
import { useRouter } from "@/shared/i18n/navigation";

const options: UserTitleStatus[] = ["WATCHED", "WANT", "WATCHING", "DROPPED"];

export function useCardStatus(kind: Kind, id: number, status: Membership, signedIn: boolean) {
  const router = useRouter();
  const { pending, failed, save } = useTrackerChange({ kind, id });
  const allowed = options.filter(value => isStatusAllowedForType(kind === "tv" ? "TV" : "MOVIE", value));

  function change(value: Membership) {
    if (!signedIn) return router.push("/login");
    if (value !== status) save({ action: "status", status: value });
  }

  return { pending, failed, allowed, change };
}
