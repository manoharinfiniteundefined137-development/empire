import type { Request, Response } from "express";
import { z } from "zod";

import {
  createProjectSchema,
  updateProjectSchema,
  projectQuerySchema,
} from "./project.schema.js";

import * as projectService from "./project.service.js";

const projectIdSchema = z.string().uuid();

export function getProjects(req: Request, res: Response) {
  const query = projectQuerySchema.parse(req.query);

  const result = projectService.getProjects(query);

  return res.status(200).json({
    success: true,
    ...result,
  });
}

export function getProjectById(req: Request, res: Response) {
  const id = projectIdSchema.parse(req.params.id);

  const project = projectService.getProjectById(id);

  return res.status(200).json({
    success: true,
    data: project,
  });
}

export function createProject(req: Request, res: Response) {
  const input = createProjectSchema.parse(req.body);

  const project = projectService.createProject(input);

  res.location(`/api/v1/projects/${project.id}`);

  return res.status(201).json({
    success: true,
    data: project,
  });
}

export function updateProject(req: Request, res: Response) {
  const id = projectIdSchema.parse(req.params.id);
  const input = updateProjectSchema.parse(req.body);

  const project = projectService.updateProject(id, input);

  return res.status(200).json({
    success: true,
    data: project,
  });
}

export function deleteProject(req: Request, res: Response) {
  const id = projectIdSchema.parse(req.params.id);

  projectService.deleteProject(id);

  return res.status(204).send();
}
