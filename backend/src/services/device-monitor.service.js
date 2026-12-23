import { prisma } from "../config/database.js";
import { env } from "../config/env.js";

let monitorInterval = null;
let isChecking = false;

export async function checkOfflineDevices() {
    if (isChecking) return;

    isChecking = true;

    try {
        const timeoutDate = new Date(Date.now() - env.device.timeoutMs);

        const result = await prisma.device.updateMany({
            where: {
                status: "ONLINE",
                OR: [
                    {
                        last_seen_at: {
                            lt: timeoutDate,
                        },
                    },
                    {
                        last_seen_at: null,
                    },
                ],
            },
            data: {
                status: "OFFLINE",
            },
        });

        if (result.count > 0) {
            console.log(`${result.count} device(s) marked as OFFLINE`);
        }
    } catch (error) {
        console.error("Device monitoring failed:", error.message);
    } finally {
        isChecking = false;
    }
}

export function startDeviceMonitor() {
    if (monitorInterval !== null) return;

    console.log("Device monitor started");

    console.log(`Device timeout: ${env.device.timeoutMs} ms`);

    console.log(`Monitor interval: ${env.device.monitorIntervalMs} ms`);

    void checkOfflineDevices();

    monitorInterval = setInterval(checkOfflineDevices, env.device.monitorIntervalMs);
}

export function stopDeviceMonitor() {
    if (monitorInterval !== null) {
        clearInterval(monitorInterval);

        monitorInterval = null;

        console.log("Device monitor stopped");
    }
}
