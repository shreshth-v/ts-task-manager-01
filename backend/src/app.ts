import express from "express";
import cors from "cors";
import taskRoutes from "./routes/taskRoutes";
import errorMiddleware from "./middlewares/errorMiddleware";

const app = express();

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, message: "API is running" });
});

app.use("/api/tasks", taskRoutes);
app.use(errorMiddleware);

export default app;
