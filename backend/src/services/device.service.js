import { prisma } from "../config/database.js";

export async function getAllDevices() {
    const devices = await prisma.device.findMany({
        include: {
            production_line: true,
        },
        orderBy: {
            device_code: "asc",
        },
    });

    return devices;
}

export async function getDeviceById(lineId, deviceId) {
    const device = await prisma.device.findFirst({
        where: {
            device_code: deviceId,
            production_line: {
                code: lineId,
            },
        },
        include: {
            production_line: true,
        },
    });

    return device;
}
