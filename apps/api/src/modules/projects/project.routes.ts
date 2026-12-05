import { Router } from "express";

import * as projectController from "./project.controller.js";

const router = Router();

router.get("/", projectController.getProjects);

router.post("/", projectController.createProject);

router.get("/:id", projectController.getProjectById);

router.patch("/:id", projectController.updateProject);

router.delete("/:id", projectController.deleteProject);

export default router;
