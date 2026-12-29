import express from "express";
import {getAllGroupOrders, getGroupOrderById, createGroupOrder, addOrUpdateShare, cancelGroupOrder} from "../../controllers/api/groupOrders.controller.js";
import { authenticateToken } from "../../middleware/auth.middleware.js";

const router = express.Router();

router.use(authenticateToken);

router.get("/", getAllGroupOrders);
router.get("/:id", getGroupOrderById);
router.post("/", createGroupOrder);
router.put("/:id/shares/me", addOrUpdateShare);
router.patch("/:id/cancel", cancelGroupOrder);

export default router;