import { PrismaClient } from "./generated/prisma/client.js";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { config } from "./config.js";

const prisma = new PrismaClient({
  adapter: new PrismaLibSql({
    url: config.databaseUrl,
  }),
});

export default prisma;
