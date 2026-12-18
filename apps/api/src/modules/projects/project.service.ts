import { AppError } from "../../middleware/error.middleware.js";

import type {
  CreateProjectInput,
  UpdateProjectInput,
  ProjectQuery,
} from "./project.schema.js";

import type { Project, ProjectListResult } from "./project.types.js";

import type { ProjectRepository } from "./repositories/project.repository.js";

export class ProjectService {
  constructor(private readonly repository: ProjectRepository) {}

  async getProjects(query: ProjectQuery): Promise<ProjectListResult> {
    return this.repository.findAll(query);
  }

  async getProjectById(id: string): Promise<Project> {
    const project = await this.repository.findById(id);

    if (!project) {
      throw new AppError(404, "Project not found");
    }

    return project;
  }

  async createProject(input: CreateProjectInput): Promise<Project> {
    return this.repository.create(input);
  }

  async updateProject(id: string, input: UpdateProjectInput): Promise<Project> {
    const project = await this.repository.update(id, input);

    if (!project) {
      throw new AppError(404, "Project not found");
    }

    return project;
  }

  async deleteProject(id: string): Promise<void> {
    const deleted = await this.repository.delete(id);

    if (!deleted) {
      throw new AppError(404, "Project not found");
    }
  }
}
