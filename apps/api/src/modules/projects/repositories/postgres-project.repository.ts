import type { Pool } from "pg";

import type {
  CreateProjectInput,
  UpdateProjectInput,
  ProjectQuery,
  ProjectStatus,
} from "../project.schema.js";

import type { Project, ProjectListResult } from "../project.types.js";

import type { ProjectRepository } from "./project.repository.js";

interface ProjectRow {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  created_at: Date;
  updated_at: Date;
}

interface ProjectCountRow {
  total: string;
}

const PROJECT_COLUMNS = `
  id,
  name,
  description,
  status,
  created_at,
  updated_at
`;

function mapProject(row: ProjectRow): Project {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    status: row.status,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

export class PostgresProjectRepository implements ProjectRepository {
  constructor(private readonly getPool: () => Pool) {}

  async findAll(query: ProjectQuery): Promise<ProjectListResult> {
    const pool = this.getPool();

    const conditions: string[] = [];
    const values: unknown[] = [];

    if (query.status) {
      values.push(query.status);

      conditions.push(`status = $${values.length}`);
    }

    if (query.search) {
      values.push(query.search);

      const parameter = `$${values.length}`;

      conditions.push(`
        (
          strpos(
            lower(name),
            lower(${parameter}::text)
          ) > 0
          OR
          strpos(
            lower(description),
            lower(${parameter}::text)
          ) > 0
        )
      `);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const offset = (query.page - 1) * query.limit;

    const client = await pool.connect();

    try {
      await client.query(`
        BEGIN TRANSACTION
        ISOLATION LEVEL REPEATABLE READ
        READ ONLY
      `);

      const countResult = await client.query<ProjectCountRow>(
        `
            SELECT COUNT(*) AS total
            FROM public.projects
            ${whereClause}
          `,
        values,
      );

      const totalRecords = Number(countResult.rows[0]?.total ?? 0);

      const dataValues = [...values, query.limit, offset];

      const dataResult = await client.query<ProjectRow>(
        `
            SELECT ${PROJECT_COLUMNS}
            FROM public.projects
            ${whereClause}
            ORDER BY created_at ASC, id ASC
            LIMIT $${values.length + 1}
            OFFSET $${values.length + 2}
          `,
        dataValues,
      );

      await client.query("COMMIT");

      return {
        data: dataResult.rows.map(mapProject),

        pagination: {
          page: query.page,
          limit: query.limit,
          totalRecords,

          totalPages: Math.ceil(totalRecords / query.limit),
        },
      };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async findById(id: string): Promise<Project | null> {
    const result = await this.getPool().query<ProjectRow>(
      `
          SELECT ${PROJECT_COLUMNS}
          FROM public.projects
          WHERE id = $1
        `,
      [id],
    );

    const row = result.rows[0];

    return row ? mapProject(row) : null;
  }

  async create(input: CreateProjectInput): Promise<Project> {
    const result = await this.getPool().query<ProjectRow>(
      `
          INSERT INTO public.projects (
            name,
            description,
            status
          )
          VALUES ($1, $2, $3)
          RETURNING ${PROJECT_COLUMNS}
        `,
      [input.name, input.description ?? "", input.status ?? "planned"],
    );

    const row = result.rows[0];

    if (!row) {
      throw new Error("Project creation returned no record");
    }

    return mapProject(row);
  }

  async update(id: string, input: UpdateProjectInput): Promise<Project | null> {
    const assignments: string[] = [];
    const values: unknown[] = [];

    if (input.name !== undefined) {
      values.push(input.name);

      assignments.push(`name = $${values.length}`);
    }

    if (input.description !== undefined) {
      values.push(input.description);

      assignments.push(`description = $${values.length}`);
    }

    if (input.status !== undefined) {
      values.push(input.status);

      assignments.push(`status = $${values.length}`);
    }

    if (assignments.length === 0) {
      return this.findById(id);
    }

    assignments.push("updated_at = NOW()");

    values.push(id);

    const result = await this.getPool().query<ProjectRow>(
      `
          UPDATE public.projects
          SET ${assignments.join(", ")}
          WHERE id = $${values.length}
          RETURNING ${PROJECT_COLUMNS}
        `,
      values,
    );

    const row = result.rows[0];

    return row ? mapProject(row) : null;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.getPool().query(
      `
          DELETE FROM public.projects
          WHERE id = $1
        `,
      [id],
    );

    return (result.rowCount ?? 0) > 0;
  }
}
