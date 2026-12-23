import { Router } from "express";
import { getDevice, getDevices } from "../controllers/device.controller.js";

const router = Router();

router.get("/", getDevices);
router.get("/:lineId/:deviceId", getDevice);

export default router;
