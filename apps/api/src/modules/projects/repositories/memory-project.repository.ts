import { randomUUID } from "node:crypto";

import type {
  CreateProjectInput,
  UpdateProjectInput,
  ProjectQuery,
} from "../project.schema.js";

import type { Project, ProjectListResult } from "../project.types.js";

import type { ProjectRepository } from "./project.repository.js";

function createSeedProjects(): Project[] {
  const now = new Date().toISOString();

  return [
    {
      id: randomUUID(),
      name: "EMPIRE Core Platform",
      description: "Enterprise management platform",
      status: "active",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: randomUUID(),
      name: "AI Knowledge Assistant",
      description: "LLM-powered knowledge management",
      status: "planned",
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export class MemoryProjectRepository implements ProjectRepository {
  private readonly projects: Project[];

  constructor(initialProjects = createSeedProjects()) {
    this.projects = initialProjects.map((project) => ({ ...project }));
  }

  async findAll(query: ProjectQuery): Promise<ProjectListResult> {
    let result = [...this.projects];

    if (query.status) {
      result = result.filter((project) => project.status === query.status);
    }

    if (query.search) {
      const search = query.search.toLowerCase();

      result = result.filter(
        (project) =>
          project.name.toLowerCase().includes(search) ||
          project.description.toLowerCase().includes(search),
      );
    }

    const totalRecords = result.length;

    const offset = (query.page - 1) * query.limit;

    return {
      data: result
        .slice(offset, offset + query.limit)
        .map((project) => ({ ...project })),

      pagination: {
        page: query.page,
        limit: query.limit,
        totalRecords,

        totalPages: Math.ceil(totalRecords / query.limit),
      },
    };
  }

  async findById(id: string): Promise<Project | null> {
    const project = this.projects.find((item) => item.id === id);

    return project ? { ...project } : null;
  }

  async create(input: CreateProjectInput): Promise<Project> {
    const now = new Date().toISOString();

    const project: Project = {
      id: randomUUID(),
      name: input.name,
      description: input.description ?? "",
      status: input.status ?? "planned",
      createdAt: now,
      updatedAt: now,
    };

    this.projects.push(project);

    return { ...project };
  }

  async update(id: string, input: UpdateProjectInput): Promise<Project | null> {
    const project = this.projects.find((item) => item.id === id);

    if (!project) {
      return null;
    }

    if (input.name !== undefined) {
      project.name = input.name;
    }

    if (input.description !== undefined) {
      project.description = input.description;
    }

    if (input.status !== undefined) {
      project.status = input.status;
    }

    project.updatedAt = new Date().toISOString();

    return { ...project };
  }

  async delete(id: string): Promise<boolean> {
    const index = this.projects.findIndex((project) => project.id === id);

    if (index === -1) {
      return false;
    }

    this.projects.splice(index, 1);

    return true;
  }
}
