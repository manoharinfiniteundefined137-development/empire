import { z } from "zod";

export const projectStatusSchema = z.enum([
  "planned",
  "active",
  "completed",
  "archived",
]);

export const projectIdSchema = z.string().uuid();

export const projectSchema = z.strictObject({
  id: projectIdSchema,
  name: z.string(),
  description: z.string(),
  status: projectStatusSchema,
  createdAt: z.string().datetime({ offset: true }),
  updatedAt: z.string().datetime({ offset: true }),
});

export const createProjectSchema = z.strictObject({
  name: z.string().trim().min(3).max(100),
  description: z.string().trim().max(2000).optional(),
  status: projectStatusSchema.optional(),
});

export const updateProjectSchema = createProjectSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one project field must be provided.",
  });

export const projectQuerySchema = z.strictObject({
  page: z.coerce.number().int().min(1).max(1_000_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(100).optional(),
  status: projectStatusSchema.optional(),
});

export const paginationSchema = z.strictObject({
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  totalRecords: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
});

export const projectResponseSchema = z.strictObject({
  success: z.literal(true),
  data: projectSchema,
});

export const projectsResponseSchema = z.strictObject({
  success: z.literal(true),
  data: z.array(projectSchema),
  pagination: paginationSchema,
});

export type Project = z.infer<typeof projectSchema>;
export type ProjectStatus = z.infer<typeof projectStatusSchema>;
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type ProjectQuery = z.infer<typeof projectQuerySchema>;
export type ProjectResponse = z.infer<typeof projectResponseSchema>;
export type ProjectsResponse = z.infer<typeof projectsResponseSchema>;
