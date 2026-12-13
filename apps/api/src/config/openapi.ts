export const openApiDocument = {
  openapi: "3.0.3",

  info: {
    title: "EMPIRE Enterprise API",
    version: "1.0.0",
    description: "API documentation for the EMPIRE enterprise platform.",
  },

  servers: [
    {
      url: "/",
      description: "Current API server",
    },
  ],

  tags: [
    {
      name: "System",
      description: "Application health and system operations",
    },
    {
      name: "Projects",
      description: "Enterprise project management",
    },
  ],

  paths: {
    "/health": {
      get: {
        tags: ["System"],
        summary: "Check application health",

        responses: {
          "200": {
            description: "Application is healthy",
          },
        },
      },
    },

    "/api/v1/projects": {
      get: {
        tags: ["Projects"],
        summary: "Retrieve projects",

        parameters: [
          {
            name: "status",
            in: "query",
            schema: { type: "string" },
          },
          {
            name: "search",
            in: "query",
            schema: { type: "string" },
          },
          {
            name: "page",
            in: "query",
            schema: {
              type: "integer",
              minimum: 1,
            },
          },
          {
            name: "limit",
            in: "query",
            schema: {
              type: "integer",
              minimum: 1,
            },
          },
        ],

        responses: {
          "200": {
            description: "Projects retrieved successfully",
          },
          "400": {
            description: "Invalid query parameters",
          },
        },
      },

      post: {
        tags: ["Projects"],
        summary: "Create a project",

        requestBody: {
          required: true,

          content: {
            "application/json": {
              schema: {
                type: "object",

                required: ["name"],

                properties: {
                  name: {
                    type: "string",
                    example: "EMPIRE Analytics",
                  },

                  description: {
                    type: "string",
                    example: "Enterprise analytics module",
                  },

                  status: {
                    type: "string",
                    example: "planned",
                  },
                },
              },
            },
          },
        },

        responses: {
          "201": {
            description: "Project created",
          },
          "400": {
            description: "Invalid request body",
          },
        },
      },
    },

    "/api/v1/projects/{id}": {
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,

          schema: {
            type: "string",
            format: "uuid",
          },
        },
      ],

      get: {
        tags: ["Projects"],
        summary: "Retrieve a project by ID",

        responses: {
          "200": {
            description: "Project retrieved",
          },
          "400": {
            description: "Invalid project ID",
          },
          "404": {
            description: "Project not found",
          },
        },
      },

      patch: {
        tags: ["Projects"],
        summary: "Update a project",

        requestBody: {
          required: true,

          content: {
            "application/json": {
              schema: {
                type: "object",

                properties: {
                  name: { type: "string" },
                  description: { type: "string" },
                  status: { type: "string" },
                },
              },
            },
          },
        },

        responses: {
          "200": {
            description: "Project updated",
          },
          "400": {
            description: "Invalid request",
          },
          "404": {
            description: "Project not found",
          },
        },
      },

      delete: {
        tags: ["Projects"],
        summary: "Delete a project",

        responses: {
          "204": {
            description: "Project deleted",
          },
          "400": {
            description: "Invalid project ID",
          },
          "404": {
            description: "Project not found",
          },
        },
      },
    },
  },
};
