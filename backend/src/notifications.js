const db = require("./db/database");

function createNotification(type, message) {
  const stmt = db.prepare(
    "INSERT INTO notifications (type, message) VALUES (?, ?)"
  );
  const info = stmt.run(type, message);
  return db
    .prepare("SELECT * FROM notifications WHERE id = ?")
    .get(info.lastInsertRowid);
}

// Avoid spamming the same reminder type over and over.
// Only create a new one if the last notification of this type
// is older than `minGapMinutes`.
function createNotificationIfNotRecent(type, message, minGapMinutes) {
  const last = db
    .prepare(
      `SELECT * FROM notifications WHERE type = ? ORDER BY created_at DESC LIMIT 1`
    )
    .get(type);

  if (last) {
    const lastTime = new Date(last.created_at + "Z").getTime();
    const diffMinutes = (Date.now() - lastTime) / 60000;
    if (diffMinutes < minGapMinutes) return null;
  }
  return createNotification(type, message);
}

module.exports = { createNotification, createNotificationIfNotRecent };
