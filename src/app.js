import express from "express";
import bookRoutes from "./routes/bookRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import errorHandler from "./middleware/errorHandler.js";
import cartRoutes from "./routes/cartRoutes.js";
import "dotenv/config";
import aiRoutes from "./routes/aiRoutes.js";
const app = express();

app.use(express.json());

app.use("/api/books", bookRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/ai", aiRoutes);

app.use(errorHandler);

export default app;
