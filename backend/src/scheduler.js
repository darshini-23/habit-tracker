const cron = require("node-cron");
const db = require("./db/database");
const { createNotificationIfNotRecent } = require("./notifications");

function getSetting(key, fallback) {
  const row = db.prepare("SELECT value FROM settings WHERE key = ?").get(key);
  return row ? Number(row.value) : fallback;
}

function hoursSince(dateStr) {
  if (!dateStr) return Infinity; // never logged -> always "overdue"
  const then = new Date(dateStr + "Z").getTime();
  return (Date.now() - then) / 3600000;
}

function checkWater() {
  const waterHours = getSetting("water_reminder_hours", 2);
  const last = db
    .prepare("SELECT created_at FROM water_logs ORDER BY created_at DESC LIMIT 1")
    .get();
  const gap = hoursSince(last ? last.created_at : null);

  if (gap >= waterHours) {
    createNotificationIfNotRecent(
      "drink_water",
      `It's been ${gap === Infinity ? "a while" : gap.toFixed(1) + " hours"} since your last water log. Drink some water now.`,
      waterHours * 60 // don't repeat more often than the reminder interval itself
    );
  }
}

function checkPlant() {
  const plantHours = getSetting("plant_reminder_hours", 24);
  const last = db
    .prepare("SELECT created_at FROM plant_logs ORDER BY created_at DESC LIMIT 1")
    .get();
  const gap = hoursSince(last ? last.created_at : null);

  if (gap >= plantHours) {
    createNotificationIfNotRecent(
      "water_plant",
      `It's been ${gap === Infinity ? "a while" : gap.toFixed(1) + " hours"} since you last watered your plant. Time to water it.`,
      plantHours * 60
    );
  }
}

function startScheduler() {
  // Run every 5 minutes
  cron.schedule("*/5 * * * *", () => {
    checkWater();
    checkPlant();
  });

  // Also run once immediately on boot so reminders don't wait 5 min
  checkWater();
  checkPlant();

  console.log("Reminder scheduler started (checks every 5 minutes).");
}

module.exports = { startScheduler };
