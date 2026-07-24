const express = require("express");
const db = require("../db/database");

const router = express.Router();

router.get("/", (req, res) => {
  const rows = db
    .prepare("SELECT * FROM water_logs ORDER BY created_at DESC LIMIT 100")
    .all();
  res.json(rows);
});

router.post("/", (req, res) => {
  let { amount_ml } = req.body;
  amount_ml = Number(amount_ml) || 250;

  const info = db
    .prepare("INSERT INTO water_logs (amount_ml) VALUES (?)")
    .run(amount_ml);

  const entry = db
    .prepare("SELECT * FROM water_logs WHERE id = ?")
    .get(info.lastInsertRowid);

  res.status(201).json({ entry });
});

module.exports = router;
