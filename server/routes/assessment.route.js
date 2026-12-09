import express from "express";
import isAuth from "../middlewares/isAuth.js";
import {
    generateCentralizedReport,
    getAssessmentSummary,
    getCentralizedReportById,
    listCentralizedReports,
} from "../controllers/assessment.controller.js";

const assessmentRouter = express.Router();

assessmentRouter.get("/summary", isAuth, getAssessmentSummary);
assessmentRouter.post("/generate-report", isAuth, generateCentralizedReport);
assessmentRouter.get("/reports", isAuth, listCentralizedReports);
assessmentRouter.get("/reports/:id", isAuth, getCentralizedReportById);

export default assessmentRouter;
