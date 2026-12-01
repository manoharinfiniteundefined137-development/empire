import { createServer } from "node:http";

const PORT = 4000;

const server = createServer((request, response) => {
  console.log(request.method, request.url);

  response.writeHead(200, {
    "Content-Type": "application/json",
  });

  response.end(
    JSON.stringify({
      application: "EMPIRE",
      status: "running",
      message: "Our Engineering Journey Begins.",
    }),
  );
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`EMPIRE server is running on http://localhost:${PORT}`);
});
