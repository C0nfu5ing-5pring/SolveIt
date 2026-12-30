import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import papersRoutes from "./routes/paper.routes.js";
import reportsRoutes from "./routes/reports.routes.js";

const app = express();
const allowed = [
  "http://localhost:3000",
  "https://solve-it-nine.vercel.app",
  "https://www.usesolveit.xyz",
  "https://usesolveit.xyz",
];

app.use(
  cors({
    origin: (origin, cb) => {
      if (
        !origin ||
        allowed.includes(origin) ||
        /^http:\/\/192\.168\.\d+\.\d+:3000$/.test(origin)
      ) {
        return cb(null, true);
      }
      cb(new Error("CORS doesn't allow the people with likes of you!"));
    },
    credentials: true,
  }),
);

app.use(express.json());
app.use("/uploads", express.static("uploads"));

app.get("/", (req, res) => {
  res.json({
    status: "API is running",
    endpoints: ["/api/auth/signup", "/api/auth/login"],
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/papers", papersRoutes);
app.use("/api/reports", reportsRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

export default app;
