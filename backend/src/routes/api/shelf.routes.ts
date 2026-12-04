import { Router } from "express";

import {
    getAllCoffeeBags,
    getSingleCoffeeBag,
    getAllTransferRequests,
    createTransferRequest,
    deleteTransferRequest
} from "../../controllers/api/shelf.controller.js";

const router = Router();

router.get("/coffeebags", getAllCoffeeBags);

router.get("/coffeebags/:id", getSingleCoffeeBag);

router.get("/transfers", getAllTransferRequests);

router.post("/transfers", createTransferRequest);

router.delete("/transfers/:id", deleteTransferRequest);

export default router;