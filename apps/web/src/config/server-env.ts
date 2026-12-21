import "server-only";

import { z } from "zod";

const serverEnvSchema = z.object({
  API_BASE_URL: z
    .string()
    .url()
    .refine((value) => {
      const url = new URL(value);

      return (
        ["http:", "https:"].includes(url.protocol) &&
        !url.username &&
        !url.password &&
        !url.search &&
        !url.hash
      );
    }),
});

export function getServerEnv() {
  const result = serverEnvSchema.safeParse({
    API_BASE_URL: process.env.API_BASE_URL,
  });

  if (!result.success) {
    throw new Error("Invalid server API configuration");
  }

  return result.data;
}
