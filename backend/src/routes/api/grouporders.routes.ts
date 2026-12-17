import express from "express";
import {getAllGroupOrders, getGroupOrderById, createGroupOrder, addOrUpdateShare, cancelGroupOrder} from "../../controllers/api/groupOrders.controller.js";
import { authenticateToken } from "../../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", getAllGroupOrders);
router.get("/:id", getGroupOrderById);
router.post("/", authenticateToken, createGroupOrder);
router.put("/:id/shares/me", authenticateToken, addOrUpdateShare);
router.patch("/:id/cancel", authenticateToken, cancelGroupOrder);

export default router;