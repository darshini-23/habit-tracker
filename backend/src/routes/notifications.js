const express = require("express");
const db = require("../db/database");

const router = express.Router();

// Unread notifications by default; ?all=true returns everything
router.get("/", (req, res) => {
  const rows = req.query.all
    ? db
        .prepare("SELECT * FROM notifications ORDER BY created_at DESC LIMIT 200")
        .all()
    : db
        .prepare(
          "SELECT * FROM notifications WHERE is_read = 0 ORDER BY created_at DESC"
        )
        .all();
  res.json(rows);
});

router.post("/:id/read", (req, res) => {
  db.prepare("UPDATE notifications SET is_read = 1 WHERE id = ?").run(
    req.params.id
  );
  res.json({ ok: true });
});

router.post("/read-all", (req, res) => {
  db.prepare("UPDATE notifications SET is_read = 1 WHERE is_read = 0").run();
  res.json({ ok: true });
});

module.exports = router;
