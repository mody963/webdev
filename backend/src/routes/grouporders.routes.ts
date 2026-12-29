import express from "express";
import { showGroupOrders, showAddGroupOrderPage, handleAddGroupOrder, showSingleGroupOrder, handleAddShare, handleCancelGroupOrder } from "../controllers/groupOrder.controller.js";

const router = express.Router();

// Route to appropriate controller functions
router.get("/grouporder", showGroupOrders);
router.get("/add-grouporder", showAddGroupOrderPage);
router.get("/grouporder/:id", showSingleGroupOrder);
router.post("/add-grouporder", handleAddGroupOrder);
router.post("/grouporder/:id/shares", handleAddShare);
router.post("/grouporder/:id/cancel", handleCancelGroupOrder);

export default router;
