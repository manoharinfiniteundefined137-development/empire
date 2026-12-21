import { z } from "zod";

export const projectStatusSchema = z.enum([
  "planned",
  "active",
  "completed",
  "archived",
]);

export const projectSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string(),
  status: projectStatusSchema,
  createdAt: z.string().datetime({ offset: true }),
  updatedAt: z.string().datetime({ offset: true }),
});

export const paginationSchema = z.object({
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  totalRecords: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
});

export const projectsResponseSchema = z.object({
  success: z.literal(true),
  data: z.array(projectSchema),
  pagination: paginationSchema,
});

export type Project = z.infer<typeof projectSchema>;

export type ProjectStatus = z.infer<typeof projectStatusSchema>;

export type ProjectsResponse = z.infer<typeof projectsResponseSchema>;
