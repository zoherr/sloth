import express from "express";

import {
    register,
    login,
    me,
    logout,
} from "../controllers/auth.controller.js";

import { authMiddleware } from "../middlewares/auth.middleware.js";
import { authRateLimit } from "../middlewares/rateLimit.middleware.js";

const authRouter = express.Router();

authRouter.post("/register", authRateLimit, register);

authRouter.post("/login", authRateLimit, login);

authRouter.get("/me", authMiddleware, me);

authRouter.post("/logout", authMiddleware, logout);

export default authRouter;