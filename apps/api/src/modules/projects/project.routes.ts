import { Router } from "express";

import type { Request, Response, NextFunction, RequestHandler } from "express";

import { getDatabasePool } from "../../database/pool.js";

import { ProjectController } from "./project.controller.js";

import { ProjectService } from "./project.service.js";

import type { ProjectRepository } from "./repositories/project.repository.js";

import { PostgresProjectRepository } from "./repositories/postgres-project.repository.js";

import { MemoryProjectRepository } from "./repositories/memory-project.repository.js";

type AsyncHandler = (req: Request, res: Response) => Promise<void>;

function asyncHandler(handler: AsyncHandler): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    void handler(req, res).catch(next);
  };
}

export function createProjectRouter(repository: ProjectRepository): Router {
  const router = Router();

  const service = new ProjectService(repository);

  const controller = new ProjectController(service);

  router.get("/", asyncHandler(controller.getProjects));

  router.post("/", asyncHandler(controller.createProject));

  router.get("/:id", asyncHandler(controller.getProjectById));

  router.patch("/:id", asyncHandler(controller.updateProject));

  router.delete("/:id", asyncHandler(controller.deleteProject));

  return router;
}

const repository: ProjectRepository =
  process.env.NODE_ENV === "test"
    ? new MemoryProjectRepository()
    : new PostgresProjectRepository(getDatabasePool);

export default createProjectRouter(repository);
