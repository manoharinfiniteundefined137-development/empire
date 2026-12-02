import { createServer } from "node:http";

const server = createServer((req, res) => {
  console.log("Request received:", req.url);

  if (req.url === "/slow") {
    const start = Date.now();

    // Intentionally block JavaScript for 5 seconds.
    while (Date.now() - start < 5000) {
      // Busy waiting for demonstration only.
    }

    res.end("Slow request completed");
    return;
  }

  res.end("Fast request completed");
});

server.listen(4000, "127.0.0.1", () => {
  console.log("Blocking experiment server started");
});
