import { Router } from "express";
import { authenticateToken } from "../../middleware/auth.middleware.js";

import {
    getAllCoffeeBags,
    getSingleCoffeeBag,
    createCoffeeBag,
    updateCoffeeBag,
    getAllTransferRequests,
    createTransferRequest,
    deleteTransferRequest,
    getTransferRecipients
} from "../../controllers/api/shelf.controller.js";

import {
    getAvailableBeans
} from "../../controllers/api/shelfbeans.controller.js";

const router = Router();
router.use(authenticateToken);

router.get("/coffeebags", getAllCoffeeBags);

router.get("/coffeebags/:id", getSingleCoffeeBag);

router.post("/coffeebags", createCoffeeBag);

router.patch("/coffeebags/:id", updateCoffeeBag);

router.get("/transfers", getAllTransferRequests);

router.post("/transfers", createTransferRequest);

router.delete("/transfers/:id", deleteTransferRequest);

router.get("/recipients", getTransferRecipients);

router.get("/beans", getAvailableBeans);

export default router;