import { prisma } from "../src/config/database.js";

async function main() {
    console.log("Starting database seeding...");

    // Seed production line
    const productionLine = await prisma.productionLine.upsert({
        where: {
            code: "line-01",
        },
        update: {
            name: "Production Line 01",
        },
        create: {
            code: "line-01",
            name: "Production Line 01",
        },
    });

    console.log("Production line seeded:", productionLine.code);

    // Device master data
    const devices = [
        {
            device_code: "machine-001",
            name: "Machine 001",
        },
        {
            device_code: "machine-002",
            name: "Machine 002",
        },
        {
            device_code: "machine-003",
            name: "Machine 003",
        },
    ];

    // Seed devices
    for (const device of devices) {
        await prisma.device.upsert({
            where: {
                production_line_id_device_code: {
                    production_line_id: productionLine.id,
                    device_code: device.device_code,
                },
            },
            update: {
                name: device.name,
            },
            create: {
                production_line_id: productionLine.id,
                device_code: device.device_code,
                name: device.name,
                status: "OFFLINE",
            },
        });

        console.log("Device seeded:", device.device_code);
    }

    console.log("Database seeding completed successfully");
}

main()
    .catch((error) => {
        console.error("Database seeding failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
