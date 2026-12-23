import { loadTrackedSeries } from "@/features/library/tracked-series";
import { upcomingEpisodes } from "./premiere";

export async function loadPremieres(userId: string, locale: string) {
  const tracked = await loadTrackedSeries(userId, locale);
  return upcomingEpisodes(tracked, new Date().toISOString().slice(0, 10));
}
