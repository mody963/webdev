import express from "express";
import {getAllGroupOrders, getGroupOrderById} from "../../controllers/api/groupOrders.controller.js";

const router = express.Router();

router.get("/", getAllGroupOrders);
router.get("/:id", getGroupOrderById);

export default router;