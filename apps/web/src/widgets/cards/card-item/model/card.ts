import type { Kind } from "@/entities/title/api/tmdb";
import type { Membership } from "@/features/library/status-buttons";

export type Card = {
  id: number;
  kind: Kind;
  name: string;
  year?: string | number | null;
  poster?: string | null;
  score?: number | null;
  rating?: number | null;
  status: Membership;
};
