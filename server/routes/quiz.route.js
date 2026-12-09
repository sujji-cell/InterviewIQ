import express from "express";
import isAuth from "../middlewares/isAuth.js";
import {
    getQuizById,
    getSupportedRoles,
    listMyQuizzes,
    saveQuizDraftAnswers,
    startTechnicalQuiz,
    submitTechnicalQuiz,
} from "../controllers/quiz.controller.js";

const quizRouter = express.Router();

quizRouter.get("/roles", getSupportedRoles);
quizRouter.post("/start", isAuth, startTechnicalQuiz);
quizRouter.get("/my-quizzes", isAuth, listMyQuizzes);
quizRouter.get("/:id", isAuth, getQuizById);
quizRouter.patch("/:id/save-answers", isAuth, saveQuizDraftAnswers);
quizRouter.post("/:id/submit", isAuth, submitTechnicalQuiz);

export default quizRouter;
