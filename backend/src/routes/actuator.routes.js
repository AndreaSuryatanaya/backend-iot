import { Router } from "express";

import { getActuators, getDeviceActuators } from "../controllers/actuator.controller.js";

const router = Router();

router.get("/", getActuators);

router.get("/:lineId/:deviceId", getDeviceActuators);

export default router;
