import express from "express";
import isAuth from "../middlewares/isAuth.js";
import {
    completeCodingAssessment,
    getCodingAssessmentById,
    listMyCodingAssessments,
    runCodeSample,
    saveDraftCode,
    startCodingAssessment,
    submitQuestionCode,
} from "../controllers/dsa.controller.js";

const dsaRouter = express.Router();

dsaRouter.post("/start", isAuth, startCodingAssessment);
dsaRouter.get("/my-assessments", isAuth, listMyCodingAssessments);
dsaRouter.get("/:id", isAuth, getCodingAssessmentById);
dsaRouter.patch("/:id/save-code", isAuth, saveDraftCode);
dsaRouter.post("/:id/run", isAuth, runCodeSample);
dsaRouter.post("/:id/submit", isAuth, submitQuestionCode);
dsaRouter.post("/:id/complete", isAuth, completeCodingAssessment);

export default dsaRouter;
