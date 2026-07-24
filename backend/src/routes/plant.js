const express = require("express");
const db = require("../db/database");

const router = express.Router();

router.get("/", (req, res) => {
  const rows = db
    .prepare("SELECT * FROM plant_logs ORDER BY created_at DESC LIMIT 100")
    .all();
  res.json(rows);
});

router.post("/", (req, res) => {
  const info = db.prepare("INSERT INTO plant_logs DEFAULT VALUES").run();
  const entry = db
    .prepare("SELECT * FROM plant_logs WHERE id = ?")
    .get(info.lastInsertRowid);
  res.status(201).json({ entry });
});

module.exports = router;
