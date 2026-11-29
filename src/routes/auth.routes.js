import { Router } from "express";
import {
	getMe,
	logout,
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

// GET logout

authRouter.get("/logout", logout);

export default authRouter;
