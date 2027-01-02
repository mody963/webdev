import { Router } from "express";
import { authenticateToken } from "../../middleware/auth.middleware.js";

import {
    getAllCoffeeBags,
    getSingleCoffeeBag,
    createCoffeeBag,
    updateCoffeeBag,
    getAllTransferRequests,
    getTransferRecipients,
    createTransferRequest,
    deleteTransferRequest
} from "../../controllers/api/shelf.controller.js";

const router = Router();
router.use(authenticateToken);

router.get("/coffeebags", getAllCoffeeBags);

router.get("/coffeebags/:id", getSingleCoffeeBag);

router.post("/coffeebags", createCoffeeBag);

router.patch("/coffeebags/:id", updateCoffeeBag);

router.get("/transfers", getAllTransferRequests);

router.get("/recipients", getTransferRecipients);

router.post("/transfers", createTransferRequest);

router.delete("/transfers/:id", deleteTransferRequest);

export default router;