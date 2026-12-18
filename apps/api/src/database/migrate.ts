import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { getDatabasePool, closeDatabasePool } from "./pool.js";

const migrationsDirectory = resolve(
  process.cwd(),
  "../../infrastructure/database/migrations",
);

async function migrate() {
  const pool = getDatabasePool();
  const client = await pool.connect();

  let lockAcquired = false;

  try {
    await client.query("SELECT pg_advisory_lock($1)", [410001]);

    lockAcquired = true;

    await client.query(`
      CREATE TABLE IF NOT EXISTS public.schema_migrations (
        name TEXT PRIMARY KEY,
        checksum TEXT NOT NULL,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    const files = (await readdir(migrationsDirectory))
      .filter((file) => /^\d+_.*\.sql$/.test(file))
      .sort();

    const applied = await client.query<{
      name: string;
      checksum: string;
    }>(`
      SELECT name, checksum
      FROM public.schema_migrations
    `);

    const appliedMigrations = new Map(
      applied.rows.map((row) => [row.name, row.checksum]),
    );

    const baselineRequested = process.argv.includes("--baseline");

    for (const file of files) {
      const sql = await readFile(resolve(migrationsDirectory, file), "utf8");

      const checksum = createHash("sha256")
        .update(sql.replace(/\r\n/g, "\n"))
        .digest("hex");

      const previousChecksum = appliedMigrations.get(file);

      if (previousChecksum !== undefined) {
        if (previousChecksum !== checksum) {
          throw new Error(`Applied migration was modified: ${file}`);
        }

        console.log(`Skipped: ${file}`);
        continue;
      }

      await client.query("BEGIN");

      try {
        if (baselineRequested && file === "001_create_projects.sql") {
          const result = await client.query<{
            exists: boolean;
          }>(`
            SELECT
              to_regclass('public.projects')
                IS NOT NULL AS exists
          `);

          if (!result.rows[0]?.exists) {
            throw new Error("Cannot baseline: projects table is missing");
          }

          console.log(`Baselining: ${file}`);
        } else {
          await client.query(sql);
        }

        await client.query(
          `
            INSERT INTO public.schema_migrations (
              name,
              checksum
            )
            VALUES ($1, $2)
          `,
          [file, checksum],
        );

        await client.query("COMMIT");

        console.log(`Applied: ${file}`);
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    }

    console.log("Database migrations completed");
  } finally {
    try {
      if (lockAcquired) {
        await client.query("SELECT pg_advisory_unlock($1)", [410001]);
      }
    } finally {
      client.release();
    }
  }
}

async function main() {
  try {
    await migrate();
  } catch (error) {
    console.error("Migration failed:", error);
    process.exitCode = 1;
  } finally {
    await closeDatabasePool();
  }
}

void main();
