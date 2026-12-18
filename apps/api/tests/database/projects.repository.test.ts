import "dotenv/config";

import pg from "pg";

import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";

import { PostgresProjectRepository } from "../../src/modules/projects/repositories/postgres-project.repository.js";

const { Pool } = pg;

const connectionString = process.env.TEST_DATABASE_URL;

if (!connectionString) {
  throw new Error("TEST_DATABASE_URL is required");
}

const databaseName = new URL(connectionString).pathname;

if (databaseName !== "/empire_test_db") {
  throw new Error("Database tests require empire_test_db");
}

const pool = new Pool({
  connectionString,
  max: 2,
  connectionTimeoutMillis: 5000,
});

const repository = new PostgresProjectRepository(() => pool);

let databaseVerified = false;

describe("PostgreSQL project repository", () => {
  beforeAll(async () => {
    const result = await pool.query<{
      name: string;
    }>(`
        SELECT current_database() AS name
      `);

    if (result.rows[0]?.name !== "empire_test_db") {
      throw new Error("Unsafe test database connection");
    }

    databaseVerified = true;
  });

  beforeEach(async () => {
    if (!databaseVerified) {
      throw new Error("Test database was not verified");
    }

    await pool.query("TRUNCATE TABLE public.projects");
  });

  afterAll(async () => {
    try {
      if (databaseVerified) {
        await pool.query("TRUNCATE TABLE public.projects");
      }
    } finally {
      await pool.end();
    }
  });

  it("creates a persistent project", async () => {
    const project = await repository.create({
      name: "Database Test Project",
      status: "active",
    });

    expect(project.id).toBeDefined();

    expect(project.status).toBe("active");

    expect(project.description).toBe("");

    const stored = await repository.findById(project.id);

    expect(stored).toEqual(project);
  });

  it("defaults status to planned", async () => {
    const project = await repository.create({
      name: "Default Status Project",
    });

    expect(project.status).toBe("planned");
  });

  it("updates supplied fields only", async () => {
    const project = await repository.create({
      name: "Original Project",
      description: "Original description",
    });

    const updated = await repository.update(project.id, {
      status: "completed",
    });

    expect(updated?.status).toBe("completed");

    expect(updated?.name).toBe("Original Project");

    expect(updated?.description).toBe("Original description");
  });

  it("filters and searches projects", async () => {
    await repository.create({
      name: "AI Assistant",
      status: "active",
    });

    await repository.create({
      name: "Resource Management",
      description: "AI resource planning",
      status: "planned",
    });

    const result = await repository.findAll({
      search: "AI",
      status: "planned",
      page: 1,
      limit: 10,
    });

    expect(result.data).toHaveLength(1);

    expect(result.data[0]?.name).toBe("Resource Management");
  });

  it("supports pagination", async () => {
    for (let index = 1; index <= 3; index++) {
      await repository.create({
        name: `Project ${index}`,
      });
    }

    const result = await repository.findAll({
      page: 2,
      limit: 2,
    });

    expect(result.data).toHaveLength(1);

    expect(result.pagination).toEqual({
      page: 2,
      limit: 2,
      totalRecords: 3,
      totalPages: 2,
    });
  });

  it("treats search characters as literal input", async () => {
    await repository.create({
      name: "100% Complete",
    });

    await repository.create({
      name: "Another Project",
    });

    const result = await repository.findAll({
      search: "%",
      page: 1,
      limit: 10,
    });

    expect(result.data).toHaveLength(1);

    expect(result.data[0]?.name).toBe("100% Complete");
  });

  it("deletes an existing project", async () => {
    const project = await repository.create({
      name: "Delete Test Project",
    });

    expect(await repository.delete(project.id)).toBe(true);

    expect(await repository.findById(project.id)).toBeNull();
  });

  it("handles missing projects", async () => {
    const id = "00000000-0000-4000-8000-000000000099";

    expect(await repository.findById(id)).toBeNull();

    expect(
      await repository.update(id, {
        name: "Missing Project",
      }),
    ).toBeNull();

    expect(await repository.delete(id)).toBe(false);
  });

  it("enforces database status constraints", async () => {
    await expect(
      pool.query(
        `
            INSERT INTO public.projects (
              name,
              status
            )
            VALUES ($1, $2)
          `,
        ["Invalid Status Project", "invalid"],
      ),
    ).rejects.toMatchObject({
      code: "23514",
    });
  });
});
