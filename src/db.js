import "dotenv/config";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import contractJson from "./prisma/contract.json" with { type: "json" };

const dbUser = process.env.POSTGRES_USER;
const dbPassword = process.env.POSTGRES_PASSWORD;
const db = process.env.POSTGRES_DB;

const dbURL = `postgresql://${dbUser}:${dbPassword}@db:5432/${db}`;

export const database = postgres({
  contract: contractFromJson(contractJson),
  url: dbURL,
});