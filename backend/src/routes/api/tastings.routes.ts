// src/routes/api/tastings.routes.ts
import express from "express";
import { authenticateToken } from "../../middleware/auth.middleware.js";
import {
  getAllTastings,
  getSingleTasting,
  createTasting,
  updateTasting,
  signUpMember,
} from "../../controllers/api/tasting.controller.js";

const router = express.Router();

// Require a valid JWT for all tasting API endpoints
router.use(authenticateToken);

router.get("/", getAllTastings);
router.get("/:id", getSingleTasting);
router.post("/", createTasting); // elke gebruiker kan tasting hosten niet alleen admin
router.patch("/:id", updateTasting); // Volgens de case mag uitsluitend de host de line-up aanpassen. Een admin die niet de host is, mag dit dus ook niet.
router.post("/:id/signups", signUpMember);    // Any authenticated member

export default router;