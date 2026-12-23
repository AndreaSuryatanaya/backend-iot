import { getAllActuators, getActuatorsByDevice } from "../services/actuator.service.js";

export async function getActuators(req, res) {
    try {
        const actuators = await getAllActuators();

        return res.status(200).json({
            message: "Actuators retrieved successfully",
            total: actuators.length,
            data: actuators,
        });
    } catch (error) {
        console.error("Failed to retrieve actuators:", error.message);

        return res.status(500).json({
            message: "Internal server error",
        });
    }
}

export async function getDeviceActuators(req, res) {
    try {
        const { lineId, deviceId } = req.params;

        const actuators = await getActuatorsByDevice(lineId, deviceId);

        if (actuators === null) {
            return res.status(404).json({
                message: "Device not found",
            });
        }

        return res.status(200).json({
            message: "Device actuators retrieved successfully",
            total: actuators.length,
            data: actuators,
        });
    } catch (error) {
        console.error("Failed to retrieve device actuators:", error.message);

        return res.status(500).json({
            message: "Internal server error",
        });
    }
}
