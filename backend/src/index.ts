import { config } from "dotenv";

config();

if (!process.env.JWT_SECRET) {
  console.error("ERROR: JWT_SECRET is not set in .env file");
  process.exit(1);
}
import "reflect-metadata";
import express from "express";
import type { Request, Response, NextFunction } from 'express';

import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";

import homeRouter from "./routes/home.routes.js";
import tastingRouter from "./routes/tastings.routes.js";
import tastingApiRouter from "./routes/api/tastings.routes.js";
import grinderRouter from "./routes/grinder.routes.js";
import groupordersRouter from "./routes/grouporders.routes.js";
import { seedGroupOrders } from "./utils/seedGroupOrders.js";
import shelfRouter from "./routes/shelf.routes.js";
import { AppDataSource } from "./data-source.js";
import { seedShelf } from "./utils/seedShelf.js";
import { seedTastings } from "./utils/seedTastings.js";
import { seedUsers } from "./utils/seed-user.js";
import { seedBeans } from "./utils/seedBeans.js";

import authApiRouter from "./routes/api/auth.routes.js";
import userApiRouter from "./routes/api/user.routes.js";
import shelfApiRouter from "./routes/api/shelf.routes.js";
import groupOrdersApiRouter from "./routes/api/grouporders.routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Set EJS as the view engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Enable CORS before body parsers so Vue (port 5173) can call the API (port 3000)
app.use(cors());
// Middleware to parse POST request bodies
app.use(express.urlencoded({ extended: true }));
app.use(express.json());


app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`Request: ${req.method} ${req.url}`);
  next();
});

// Mount home routes at root (http://localhost:3000/ and http://localhost:3000/bye)
app.use(homeRouter);

// Mount feature routers
app.use(tastingRouter);      // http://localhost:3000/tastings
app.use(grinderRouter);      // http://localhost:3000/grinder
app.use(groupordersRouter);  // http://localhost:3000/grouporder
app.use("/shelf", shelfRouter); // http://localhost:3000/shelf
app.use("/api/auth", authApiRouter);
app.use("/api/users", userApiRouter);
app.use("/api/grouporders", groupOrdersApiRouter);

// REST API Routes (must come BEFORE the 404 fallback)
app.use("/api/tastings", tastingApiRouter);
app.use("/api/shelf", shelfApiRouter);

// 404 Fallback
app.use((req: Request, res: Response) => {
  res.status(404).send("<h1>404 - Page Not Found</h1>");
});

// Global error handling van de mmiddleware
// Als er ergens iets fout gaat, komt de fout hier terecht.
// We laten de fout zien in de terminal, zodat we weten wat misging.
// Daarna vertellen we de gebruiker dat er iets fout is gegaan.
// Als de fout geen eigen foutcode heeft, gebruiken we code 500.
app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
    console.error("Error:", err);
    res.status(err.status || 500).send(err.message || "Internal Server Error");
});


AppDataSource.initialize()
  .then(async () => {
    console.log("Database connected");
    await seedUsers();
    await seedBeans();
    await seedShelf();
    await seedTastings();
    await seedGroupOrders();

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error);
  });
