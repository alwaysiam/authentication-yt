import { Router } from "express";
import { getMe, register } from "../controllers/auth.controller.js";

const authRouter = Router();

// POST /api/auth/register

authRouter.post("/register", register);
authRouter.get("/getme", getMe);

export default authRouter;
