import { createServer } from "node:http";

const server = createServer((req, res) => {
  console.log("Request received:", req.url);

  if (req.url === "/slow") {
    setTimeout(() => {
      res.end("Slow request completed");
    }, 5000);

    return;
  }

  res.end("Fast request completed");
});

server.listen(4000, "127.0.0.1", () => {
  console.log("Non-blocking experiment server started");
});
