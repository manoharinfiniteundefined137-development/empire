import type {
  CreateProjectInput,
  UpdateProjectInput,
  ProjectQuery,
} from "../project.schema.js";

import type { Project, ProjectListResult } from "../project.types.js";

export interface ProjectRepository {
  findAll(query: ProjectQuery): Promise<ProjectListResult>;

  findById(id: string): Promise<Project | null>;

  create(input: CreateProjectInput): Promise<Project>;

  update(id: string, input: UpdateProjectInput): Promise<Project | null>;

  delete(id: string): Promise<boolean>;
}
