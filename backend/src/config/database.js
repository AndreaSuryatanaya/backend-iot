import "dotenv/config";
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

export async function initializeDatabase() {
    await prisma.$connect();

    console.log("Database connected successfully");
}

export async function disconnectDatabase() {
    await prisma.$disconnect();

    console.log("Database disconnected");
}
