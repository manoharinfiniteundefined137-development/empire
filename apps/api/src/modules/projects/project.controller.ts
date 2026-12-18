import type { Request, Response } from "express";

import { z } from "zod";

import {
  createProjectSchema,
  updateProjectSchema,
  projectQuerySchema,
} from "./project.schema.js";

import type { ProjectService } from "./project.service.js";

const projectIdSchema = z.string().uuid();

export class ProjectController {
  constructor(private readonly service: ProjectService) {}

  getProjects = async (req: Request, res: Response): Promise<void> => {
    const query = projectQuerySchema.parse(req.query);

    const result = await this.service.getProjects(query);

    res.status(200).json({
      success: true,
      ...result,
    });
  };

  getProjectById = async (req: Request, res: Response): Promise<void> => {
    const id = projectIdSchema.parse(req.params.id);

    const project = await this.service.getProjectById(id);

    res.status(200).json({
      success: true,
      data: project,
    });
  };

  createProject = async (req: Request, res: Response): Promise<void> => {
    const input = createProjectSchema.parse(req.body);

    const project = await this.service.createProject(input);

    res.location(`/api/v1/projects/${project.id}`);

    res.status(201).json({
      success: true,
      data: project,
    });
  };

  updateProject = async (req: Request, res: Response): Promise<void> => {
    const id = projectIdSchema.parse(req.params.id);

    const input = updateProjectSchema.parse(req.body);

    const project = await this.service.updateProject(id, input);

    res.status(200).json({
      success: true,
      data: project,
    });
  };

  deleteProject = async (req: Request, res: Response): Promise<void> => {
    const id = projectIdSchema.parse(req.params.id);

    await this.service.deleteProject(id);

    res.status(204).send();
  };
}
