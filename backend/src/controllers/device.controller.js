import { getAllDevices, getDeviceById } from "../services/device.service.js";

export async function getDevices(req, res) {
    try {
        const devices = await getAllDevices();

        return res.status(200).json({
            message: "Devices retrieved successfully",
            total: devices.length,
            data: devices,
        });
    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: "Internal server error",
        });
    }
}

export async function getDevice(req, res) {
    try {
        const { lineId, deviceId } = req.params;

        const device = await getDeviceById(lineId, deviceId);

        if (!device) {
            return res.status(404).json({
                message: "Device not found",
            });
        }

        return res.status(200).json({
            message: "Device retrieved successfully",
            data: device,
        });
    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: "Internal server error",
        });
    }
}
