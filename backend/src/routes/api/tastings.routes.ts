// src/routes/api/tastings.routes.ts
import express from "express";
import { authenticateToken, requireAdmin } from "../../middleware/auth.middleware.js";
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
router.post("/", requireAdmin, createTasting); // Admin-only
router.post("/:id/signups", signUpMember);    // Any authenticated member

export default router;