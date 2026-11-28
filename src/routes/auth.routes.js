import { Router } from "express";
import {
	getMe,
	refreshToken,
	register,
} from "../controllers/auth.controllers.js";

const authRouter = Router();

// POST register user
authRouter.post("/register", register);

// GET login user
authRouter.get("/login", getMe);

// GET refresh token
authRouter.get("/refresh-token", refreshToken);

export default authRouter;
