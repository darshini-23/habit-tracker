const express = require("express");
const cors = require("cors");
const { startScheduler } = require("./scheduler");

const foodRoutes = require("./routes/food");
const waterRoutes = require("./routes/water");
const plantRoutes = require("./routes/plant");
const notificationRoutes = require("./routes/notifications");
const statusRoutes = require("./routes/status");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/food", foodRoutes);
app.use("/api/water", waterRoutes);
app.use("/api/plant", plantRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/status", statusRoutes);

app.use((req, res) => res.status(404).json({ error: "Not found" }));

app.listen(PORT, () => {
  console.log(`Habit Tracker API running on http://localhost:${PORT}`);
  startScheduler();
});
