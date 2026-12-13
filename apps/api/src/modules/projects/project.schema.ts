import { z } from "zod";

export const projectStatusSchema = z.enum([
  "planned",
  "active",
  "completed",
  "archived",
]);

// export const createProjectSchema = z
//   .object({
//     name: z.string().trim().min(3).max(100),
//     description: z.string().trim().max(2000).optional(),
//   })
//   .strict();

// export const updateProjectSchema = createProjectSchema
//   .extend({
//     status: projectStatusSchema,
//   })
//   .partial()
//   .refine((data) => Object.keys(data).length > 0, {
//     message: "At least one field must be provided",
//   });
export const createProjectSchema = z
  .object({
    name: z.string().trim().min(3).max(100),
    description: z.string().trim().max(2000).optional(),
    status: projectStatusSchema.optional(),
  })
  .strict();

export const updateProjectSchema = createProjectSchema
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });
export const projectQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: projectStatusSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;

export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;

export type ProjectQuery = z.infer<typeof projectQuerySchema>;

export type ProjectStatus = z.infer<typeof projectStatusSchema>;
