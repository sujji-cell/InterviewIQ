import express from "express";
import {
    getCurrentUser,
    updateTargetRole,
    updateThemePreference,
} from "../controllers/user.contoller.js";
import isAuth from "../middlewares/isAuth.js";

const userRouter = express.Router();
userRouter.get("/current-user", isAuth, getCurrentUser);
userRouter.patch("/target-role", isAuth, updateTargetRole);
userRouter.patch("/theme", isAuth, updateThemePreference);

export default userRouter;

