import "dotenv/config";
import { definePrismaConfig } from "prisma/config";
import { defineConfig, postgres18, postgresDriver, prisma7Schema } from "@prisma/orm-postgres/config";

const dbUser = process.env.POSTGRES_USER;
const dbPassword = process.env.POSTGRES_PASSWORD;
const db = process.env.POSTGRES_DB;

const dbURL = `postgresql://${dbUser}:${dbPassword}@db:5432/${db}`;

export default definePrismaConfig({
  orm: defineConfig({
    contract: prisma7Schema("prisma/schema.prisma", {
      requiredCapabilities: [...postgres18, ...postgresDriver], // PostgreSQL 18
    }),
    output: "src/prisma",
    db: { connection: dbURL },
  }),
});