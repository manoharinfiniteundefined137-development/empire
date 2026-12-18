import type { ProjectStatus } from "./project.schema.js";

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

export interface ProjectListResult {
  data: Project[];
  pagination: Pagination;
}
