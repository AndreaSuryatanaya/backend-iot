import { prisma } from "../config/database.js";

export async function getDashboardSummary() {
    const deviceStats = await prisma.device.groupBy({
        by: ["status"],
        _count: {
            _all: true,
        },
    });

    const onlineDevices = deviceStats.find((item) => item.status === "ONLINE")?._count._all ?? 0;

    const offlineDevices = deviceStats.find((item) => item.status === "OFFLINE")?._count._all ?? 0;

    const totalDevices = onlineDevices + offlineDevices;

    const availability = totalDevices > 0 ? Number(((onlineDevices / totalDevices) * 100).toFixed(2)) : 0;

    return {
        total_devices: totalDevices,
        online_devices: onlineDevices,
        offline_devices: offlineDevices,
        availability_percentage: availability,
        timestamp: new Date().toISOString(),
    };
}
