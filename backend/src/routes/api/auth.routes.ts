import express from "express";
import { loginUser, createNewUser } from "../../controllers/api/auth.controller.js";

const router = express.Router();

router.post("/register", createNewUser);
router.post("/login", loginUser);

export default router;