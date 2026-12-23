import { Router } from "express";
import { getHistory } from "../controllers/telemetry.controller.js";

const router = Router();

router.get("/history", getHistory);

export default router;
