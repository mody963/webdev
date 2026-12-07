// src/routes/api/tastings.routes.ts
import express from "express";
import { authenticateToken } from "../../middleware/auth.middleware.js";
import {
  getAllTastings,
  getSingleTasting,
  createTasting,
  signUpMember,
} from "../../controllers/api/tasting.controller.js";

const router = express.Router();

// Require a valid JWT for all tasting API endpoints
router.use(authenticateToken);

router.get("/", getAllTastings);
router.get("/:id", getSingleTasting);
router.post("/", createTasting); // elke gebruiker kan tasting hosten niet alleen admin
router.post("/:id/signups", signUpMember);    // Any authenticated member

export default router;