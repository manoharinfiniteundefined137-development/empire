import { randomUUID } from "node:crypto";

import { AppError } from "../../middleware/error.middleware.js";

import type {
  CreateProjectInput,
  UpdateProjectInput,
  ProjectQuery,
  ProjectStatus,
} from "./project.schema.js";

interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
}

const projects: Project[] = [
  {
    id: randomUUID(),
    name: "EMPIRE Core Platform",
    description: "Enterprise management platform",
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: randomUUID(),
    name: "AI Knowledge Assistant",
    description: "LLM-powered knowledge management",
    status: "planned",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export function getProjects(query: ProjectQuery) {
  let result = [...projects];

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
    data: result.slice(offset, offset + query.limit),
    pagination: {
      page: query.page,
      limit: query.limit,
      totalRecords,
      totalPages: Math.ceil(totalRecords / query.limit),
    },
  };
}

export function getProjectById(id: string): Project {
  const project = projects.find((item) => item.id === id);

  if (!project) {
    throw new AppError(404, "Project not found");
  }

  return project;
}

export function createProject(input: CreateProjectInput): Project {
  const now = new Date().toISOString();

  const project: Project = {
    id: randomUUID(),
    name: input.name,
    description: input.description ?? "",
    status: "planned",
    createdAt: now,
    updatedAt: now,
  };

  projects.push(project);

  return project;
}

export function updateProject(id: string, input: UpdateProjectInput): Project {
  const project = getProjectById(id);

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

  return project;
}

export function deleteProject(id: string): void {
  const index = projects.findIndex((project) => project.id === id);

  if (index === -1) {
    throw new AppError(404, "Project not found");
  }

  projects.splice(index, 1);
}
