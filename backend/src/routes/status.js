const express = require("express");
const db = require("../db/database");

const router = express.Router();

function hoursSince(dateStr) {
  if (!dateStr) return null;
  const then = new Date(dateStr + "Z").getTime();
  return (Date.now() - then) / 3600000;
}

router.get("/", (req, res) => {
  const lastWater = db
    .prepare("SELECT created_at FROM water_logs ORDER BY created_at DESC LIMIT 1")
    .get();
  const lastPlant = db
    .prepare("SELECT created_at FROM plant_logs ORDER BY created_at DESC LIMIT 1")
    .get();
  const todayFoodCounts = db
    .prepare(
      `SELECT category, COUNT(*) as count FROM food_logs
       WHERE date(created_at) = date('now') GROUP BY category`
    )
    .all();
  const settings = Object.fromEntries(
    db.prepare("SELECT key, value FROM settings").all().map((r) => [r.key, r.value])
  );

  res.json({
    last_water_at: lastWater ? lastWater.created_at : null,
    hours_since_water: hoursSince(lastWater ? lastWater.created_at : null),
    last_plant_at: lastPlant ? lastPlant.created_at : null,
    hours_since_plant: hoursSince(lastPlant ? lastPlant.created_at : null),
    today_food_counts: todayFoodCounts,
    settings: {
      water_reminder_hours: Number(settings.water_reminder_hours),
      plant_reminder_hours: Number(settings.plant_reminder_hours)
    }
  });
});

router.put("/settings", (req, res) => {
  const { water_reminder_hours, plant_reminder_hours } = req.body;
  const upsert = db.prepare(
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
  );
  if (water_reminder_hours) upsert.run("water_reminder_hours", String(water_reminder_hours));
  if (plant_reminder_hours) upsert.run("plant_reminder_hours", String(plant_reminder_hours));
  res.json({ ok: true });
});

module.exports = router;
