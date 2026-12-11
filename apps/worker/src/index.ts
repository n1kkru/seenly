import cron from "node-cron";

console.info("[seenly-worker] started (calendar sync jobs land here)");

cron.schedule("0 */6 * * *", () => {
  console.info("[seenly-worker] placeholder: refresh air dates from TMDB cache");
});
