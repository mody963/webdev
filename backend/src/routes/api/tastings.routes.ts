// src/routes/api/tastings.routes.ts
import express from "express";
import { authenticateToken } from "../../middleware/auth.middleware.js";
import {
  getAllTastings,
  getSingleTasting,
  createTasting,
  updateTasting,
  signUpMember,
  cancelSignup,
  cancelTasting
} from "../../controllers/api/tasting.controller.js";

const router = express.Router();

// Require a valid JWT for all tasting API endpoints
router.use(authenticateToken);

router.get("/", getAllTastings);
router.get("/:id", getSingleTasting);
router.post("/", createTasting); // elke gebruiker kan tasting hosten niet alleen admin
router.patch("/:id", updateTasting); // Volgens de case mag uitsluitend de host de line-up aanpassen. Een admin die niet de host is, mag dit dus ook niet.
router.post("/:id/signups", signUpMember);    // Any authenticated member
router.delete("/:id/signups/me", cancelSignup);
//ik verander alleen de status. De tasting, inschrijvingen en eventuele scores blijven bewaard.
// De actieve-statuscontrole is een eenvoudige keuze om dubbele annuleringen en het annuleren van afgeronde tastings te voorkomen.
router.patch("/:id/cancel", cancelTasting); // patch omdat we de tasting gedeeltelijk wijzigen, niet verwijderen.
export default router;