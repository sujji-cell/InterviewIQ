import express from "express";
import {
    register,
    login,
    logout,
    getCurrentAuthUser,
    authRateLimiter,
} from "../controllers/auth.controller.js";
import isAuth from "../middlewares/isAuth.js";

const authRouter = express.Router();

authRouter.post("/register", authRateLimiter, register);
authRouter.post("/login", authRateLimiter, login);
authRouter.post("/logout", logout);
authRouter.get("/logout", logout);
authRouter.get("/me", isAuth, getCurrentAuthUser);

export default authRouter;