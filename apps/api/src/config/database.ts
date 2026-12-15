import "dotenv/config";
import { z } from "zod";

const databaseConfigSchema = z.object({
  DATABASE_URL: z
    .string()
    .url()
    .refine(
      (value) =>
        value.startsWith("postgresql://") || value.startsWith("postgres://"),
      "DATABASE_URL must be a PostgreSQL URL",
    ),

  DB_POOL_MAX: z.coerce.number().int().min(1).max(100).default(10),

  DB_IDLE_TIMEOUT_MS: z.coerce.number().int().positive().default(30_000),

  DB_CONNECTION_TIMEOUT_MS: z.coerce.number().int().positive().default(5_000),
});

export function getDatabaseConfig() {
  const result = databaseConfigSchema.safeParse(process.env);

  if (!result.success) {
    const fields = result.error.issues
      .map((issue) => issue.path.join("."))
      .join(", ");

    throw new Error(`Invalid database configuration: ${fields}`);
  }

  return result.data;
}
