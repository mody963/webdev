import express from "express";
import { authenticateToken, requireAdmin } from "../../middleware/auth.middleware.js";
import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser
} from "../../controllers/api/user.controller.js";
const router = express.Router();

router.use(authenticateToken);

router.get("/", requireAdmin, getAllUsers);
router.get("/:id", getUserById);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser); // Omdat een gewone gebruiker ook zijn eigen account mag verwijderen.

export default router;