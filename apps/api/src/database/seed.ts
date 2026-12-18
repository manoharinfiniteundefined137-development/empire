import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { getDatabasePool, closeDatabasePool } from "./pool.js";

async function seed() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Development seeds are disabled in production");
  }

  const pool = getDatabasePool();

  const directory = resolve(
    process.cwd(),
    "../../infrastructure/database/seeds",
  );

  const files = (await readdir(directory))
    .filter((file) => file.endsWith(".sql"))
    .sort();

  for (const file of files) {
    const sql = await readFile(resolve(directory, file), "utf8");

    const client = await pool.connect();

    try {
      await client.query(sql);
      console.log(`Seed executed: ${file}`);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
}

async function main() {
  try {
    await seed();
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await closeDatabasePool();
  }
}

void main();
