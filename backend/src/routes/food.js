const express = require("express");
const db = require("../db/database");
const { createNotification } = require("../notifications");

const router = express.Router();

const UNHEALTHY_ALERT_MESSAGES = [
  "That was an unhealthy pick. Balance it with water and a healthier next meal.",
  "Unhealthy food logged. Your body will thank you for choosing better next time.",
  "Noted as unhealthy. Try swapping this for a fruit or a salad at your next meal."
];

router.get("/", (req, res) => {
  const rows = db
    .prepare("SELECT * FROM food_logs ORDER BY created_at DESC LIMIT 100")
    .all();
  res.json(rows);
});

router.post("/", (req, res) => {
  const { food_name, category } = req.body;

  if (!food_name || typeof food_name !== "string" || !food_name.trim()) {
    return res.status(400).json({ error: "food_name is required" });
  }
  if (!["healthy", "unhealthy"].includes(category)) {
    return res
      .status(400)
      .json({ error: "category must be 'healthy' or 'unhealthy'" });
  }

  const info = db
    .prepare(
      "INSERT INTO food_logs (food_name, category) VALUES (?, ?)"
    )
    .run(food_name.trim(), category);

  const entry = db
    .prepare("SELECT * FROM food_logs WHERE id = ?")
    .get(info.lastInsertRowid);

  let notification = null;
  if (category === "unhealthy") {
    const msg =
      UNHEALTHY_ALERT_MESSAGES[
        Math.floor(Math.random() * UNHEALTHY_ALERT_MESSAGES.length)
      ];
    notification = createNotification(
      "unhealthy_food",
      `You logged "${entry.food_name}" as unhealthy. ${msg}`
    );
  }

  res.status(201).json({ entry, notification });
});

module.exports = router;
