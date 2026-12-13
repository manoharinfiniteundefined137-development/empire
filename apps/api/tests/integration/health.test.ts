import { describe, it, expect } from "vitest";
import request from "supertest";

import app from "../../src/app.js";

describe("System API", () => {
  describe("GET /health", () => {
    it("should return HTTP 200", async () => {
      const response = await request(app).get("/health");

      expect(response.status).toBe(200);
    });

    it("should report a healthy application", async () => {
      const response = await request(app).get("/health");

      expect(response.body.status).toBe("healthy");
    });

    it("should return JSON content", async () => {
      const response = await request(app).get("/health");

      expect(response.headers["content-type"]).toMatch(/application\/json/);
    });
  });

  describe("Unknown routes", () => {
    it("should return HTTP 404", async () => {
      const response = await request(app).get("/unknown-route");

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});

describe("Request correlation", () => {
  it("should return a request ID", async () => {
    const response = await request(app).get("/health");

    expect(response.headers["x-request-id"]).toBeTypeOf("string");

    expect(response.headers["x-request-id"]).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
  });

  it("should generate unique request IDs", async () => {
    const first = await request(app).get("/health");

    const second = await request(app).get("/health");

    expect(first.headers["x-request-id"]).not.toBe(
      second.headers["x-request-id"],
    );
  });
});

describe("HTTP security headers", () => {
  it("should prevent MIME type sniffing", async () => {
    const response = await request(app).get("/health");

    expect(response.headers["x-content-type-options"]).toBe("nosniff");
  });

  it("should remove the Express identification header", async () => {
    const response = await request(app).get("/health");

    expect(response.headers["x-powered-by"]).toBeUndefined();
  });
});
