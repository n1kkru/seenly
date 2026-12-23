import assert from "node:assert/strict";
import { test } from "node:test";
import { watchingActivity, progress } from "./activity.ts";

const watch = (seasonNumber, date) => ({ seasonNumber, episodeNumber: 1, watchedAt: new Date(date) });
const today = "2026-12-18";
const seasons = [
  { season_number: 1, air_date: "2025-01-01" },
  { season_number: 2, air_date: "2026-12-10" },
  { season_number: 3, air_date: "2027-01-01" },
];

test("the newest episode watch wins over older watches", () => {
  const activity = watchingActivity([watch(1, "2026-12-15"), watch(1, "2026-12-11")], [], today);
  assert.equal(activity.activityAt, Date.parse("2026-12-15"));
  assert.equal(activity.newSeason, false);
});

test("a new season takes priority until a later episode watch", () => {
  const olderWatch = watchingActivity([watch(1, "2026-12-01")], [], today);
  const premiered = watchingActivity([watch(1, "2026-12-01")], seasons, today);
  const laterWatch = watchingActivity([watch(1, "2026-12-11")], [], today);

  assert.equal(premiered.newSeason, true);
  assert.equal(premiered.activityAt, Date.parse("2026-12-10"));
  assert.ok(premiered.activityAt > olderWatch.activityAt);
  assert.ok(laterWatch.activityAt > premiered.activityAt);
});

test("future and already watched seasons do not count as new", () => {
  assert.equal(watchingActivity([watch(2, "2026-12-11")], seasons, today).newSeason, false);
  assert.equal(watchingActivity([], seasons, today).newSeason, false);
});

test("progress excludes specials and missing season counts", () => {
  const list = [watch(0, today), watch(1, today)];
  assert.deepEqual(progress(list, [0, 1, 2].map(season_number => ({ season_number, episode_count: 12 }))), { seen: 1, total: 24 });
  assert.equal(progress(list, seasons), undefined);
});
