import { createServer } from "node:http";
import { randomUUID } from "node:crypto";

const projects = [
  {
    id: randomUUID(),
    name: "EMPIRE Core Platform",
    description: "Enterprise management platform",
    status: "active",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: randomUUID(),
    name: "AI Knowledge Assistant",
    description: "LLM-powered knowledge management",
    status: "planned",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const PORT = 4000;

const server = createServer((req, res) => {
  const method = req.method;

  const url = new URL(req.url, "http://127.0.0.1:4000");

  const pathname = url.pathname;

  console.log(url.pathname);
  // /api/projects

  console.log(url.searchParams.get("status"));
  // active

  console.log(url.searchParams.get("page"));
  // 2
  console.log(method, pathname);

  const projectMatch = pathname.match(/^\/api\/projects\/([^/]+)$/);

  if (method === "GET" && projectMatch) {
    const projectId = projectMatch[1];

    const project = projects.find((item) => item.id === projectId);

    if (!project) {
      return sendJSON(res, 404, {
        error: "Project not found",
      });
    }

    return sendJSON(res, 200, {
      data: project,
    });
  }

  function sendJSON(res, statusCode, payload) {
    res.writeHead(statusCode, {
      "Content-Type": "application/json; charset=utf-8",
    });

    res.end(JSON.stringify(payload));
  }
  if (method === "GET" && pathname === "/health") {
    return sendJSON(res, 200, {
      status: "healthy",
      service: "EMPIRE API",
    });
  }

  if (method === "GET" && pathname === "/api/projects") {
    const status = url.searchParams.get("status");

    let result = projects;

    if (status) {
      result = result.filter((project) => project.status === status);
    }

    return sendJSON(res, 200, {
      data: result,
      count: result.length,
    });
  }

  const search = url.searchParams.get("search");

  if (search) {
    result = result.filter((project) =>
      project.name.toLowerCase().includes(search.toLowerCase()),
    );
  }

  res.writeHead(404, {
    "Content-Type": "application/json",
  });

  res.end(
    JSON.stringify({
      error: "Route not found",
    }),
  );
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`EMPIRE API running on port ${PORT}`);
});
