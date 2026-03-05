import express from "express";
import cors from "cors";
import path from "path";

import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import studentRoutes from "./routes/student.routes.js";
import parentRoutes from "./routes/parent.routes.js";
import { errorHandler } from "./middleware/error.js";

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "2mb" }));

// serve uploaded PDFs (MVP only)
app.use("/uploads", express.static(path.join(process.cwd(), "src/uploads")));

app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/auth", authRoutes);
app.use("/admin", adminRoutes);
app.use("/student", studentRoutes);
app.use("/parent", parentRoutes);

app.use(errorHandler);

app.get("/", (req, res) => {
  res.json({ message: "E-learning API is running ✅" });
});
export default app;