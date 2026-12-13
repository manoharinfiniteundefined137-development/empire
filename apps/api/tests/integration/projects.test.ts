import { describe, it, expect, beforeEach, afterEach } from "vitest";

import request from "supertest";
import { randomUUID } from "node:crypto";

import app from "../../src/app.js";

const BASE_URL = "/api/v1/projects";

describe("Projects API", () => {
  describe("GET /api/v1/projects", () => {
    it("should return a list of projects", async () => {
      const response = await request(app).get(BASE_URL);

      expect(response.status).toBe(200);
      expect(response.body.data).toBeInstanceOf(Array);
    });

    it("should filter projects by status", async () => {
      const response = await request(app)
        .get(BASE_URL)
        .query({ status: "planned" });

      expect(response.status).toBe(200);

      expect(response.body.data.length).toBeGreaterThan(0);

      for (const project of response.body.data) {
        expect(project.status).toBe("planned");
      }
    });

    it("should search projects by name", async () => {
      const response = await request(app).get(BASE_URL).query({ search: "AI" });

      expect(response.status).toBe(200);

      expect(
        response.body.data.some(
          (project: { name: string }) =>
            project.name === "AI Knowledge Assistant",
        ),
      ).toBe(true);
    });

    it("should support pagination", async () => {
      const response = await request(app).get(BASE_URL).query({
        page: 1,
        limit: 1,
      });

      expect(response.status).toBe(200);
      expect(response.body.data.length).toBe(1);
      expect(response.body.pagination.page).toBe(1);
    });

    it("should reject invalid pagination", async () => {
      const response = await request(app).get(BASE_URL).query({ page: 0 });

      expect(response.status).toBe(400);
    });
  });

  describe("POST /api/v1/projects", () => {
    it("should reject an empty project name", async () => {
      const response = await request(app).post(BASE_URL).send({
        name: "",
      });

      expect(response.status).toBe(400);
    });

    it("should reject an invalid status", async () => {
      const response = await request(app).post(BASE_URL).send({
        name: "Invalid Project",
        status: "invalid",
      });

      expect(response.status).toBe(400);
    });

    it("should reject unexpected fields", async () => {
      const response = await request(app).post(BASE_URL).send({
        name: "Test Project",
        unexpected: true,
      });

      expect(response.status).toBe(400);
    });

    it("should reject malformed JSON", async () => {
      const response = await request(app)
        .post(BASE_URL)
        .set("Content-Type", "application/json")
        .send("{bad");

      expect(response.status).toBe(400);
    });
  });

  describe("Project lifecycle", () => {
    let projectId: string | undefined;

    beforeEach(async () => {
      projectId = undefined;

      const response = await request(app)
        .post(BASE_URL)
        .send({
          name: `Test Project ${randomUUID()}`,
          description: "Automated integration test",
          status: "planned",
        });

      expect(response.status).toBe(201);

      projectId = response.body.data.id;

      expect(projectId).toBeTypeOf("string");
    });

    afterEach(async () => {
      if (projectId) {
        await request(app).delete(`${BASE_URL}/${projectId}`).expect(204);
      }
    });

    it("should retrieve a created project", async () => {
      const response = await request(app).get(`${BASE_URL}/${projectId}`);

      expect(response.status).toBe(200);
      expect(response.body.data.id).toBe(projectId);
    });

    it("should update an existing project", async () => {
      const response = await request(app)
        .patch(`${BASE_URL}/${projectId}`)
        .send({
          name: "Updated Project",
          status: "active",
        });

      expect(response.status).toBe(200);
      expect(response.body.data.name).toBe("Updated Project");
      expect(response.body.data.status).toBe("active");
    });

    it("should reject an empty update", async () => {
      const response = await request(app)
        .patch(`${BASE_URL}/${projectId}`)
        .send({});

      expect(response.status).toBe(400);
    });

    it("should delete an existing project", async () => {
      const deletedId = projectId;

      const response = await request(app).delete(`${BASE_URL}/${deletedId}`);

      expect(response.status).toBe(204);

      projectId = undefined;

      const result = await request(app).get(`${BASE_URL}/${deletedId}`);

      expect(result.status).toBe(404);
    });
  });

  describe("Invalid project identifiers", () => {
    it("should reject invalid UUIDs", async () => {
      const response = await request(app).get(`${BASE_URL}/not-a-uuid`);

      expect(response.status).toBe(400);
    });

    it("should return 404 for missing projects", async () => {
      const response = await request(app).get(`${BASE_URL}/${randomUUID()}`);

      expect(response.status).toBe(404);
    });
  });
});
