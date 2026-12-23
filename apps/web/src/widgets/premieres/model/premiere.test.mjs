import assert from "node:assert/strict";
import { test } from "node:test";
import { premiere, upcomingEpisodes } from "./premiere.ts";

const today = "2026-12-18";
const seasons = [
  { season_number: 1, air_date: "2025-01-01" },
  { season_number: 2, air_date: "2026-12-10" },
  { season_number: 3, air_date: "2027-01-01" },
];

test("only future regular premieres are shown, even with earlier unwatched episodes", () => {
  const next = { season_number: 2, episode_number: 3, air_date: today };
  assert.equal(premiere({ next_episode_to_air: next }, today), undefined);
  assert.deepEqual(premiere({ seasons }, today), { date: "2027-01-01", season: 3, episode: 1 });
  assert.deepEqual(premiere({ seasons, next_episode_to_air: { ...next, air_date: "2026-12-20" } }, today),
    { date: "2026-12-20", season: 2, episode: 3 });
});

test("premieres skip missing dates and sort independently of watching activity", () => {
  const show = (id, air_date) => ({
    series: { id }, title: { next_episode_to_air: { season_number: 1, episode_number: 2, air_date } },
  });
  const upcoming = upcomingEpisodes([show(1, "2027-01-03"), show(2, null), show(3, "2026-12-20")], today);
  assert.deepEqual(upcoming.map(item => item.series.id), [3, 1]);
});
