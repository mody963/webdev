import express from "express";
import {getAllGroupOrders} from "../../controllers/api/groupOrders.controller.js";

const router = express.Router();

router.get("/", getAllGroupOrders);

export default router;