import { createServer } from "node:http";

const server = createServer((req, res) => {
  console.log("\n--- Incoming Request ---");

  console.log("Method:", req.method);
  console.log("URL:", req.url);
  console.log("HTTP Version:", req.httpVersion);
  console.log("Headers:", req.headers);
  console.log("Client IP:", req.socket.remoteAddress);
  console.log("Client Port:", req.socket.remotePort);
  console.log("Server Port:", req.socket.localPort);
  console.log("Process ID:", process.pid);

  res.writeHead(200, {
    "Content-Type": "application/json",
  });

  res.end(
    JSON.stringify({
      application: "EMPIRE",
      status: "running",
    }),
  );
});

server.on("connection", (socket) => {
  console.log("New TCP connection:", socket.remotePort);

  socket.on("close", () => {
    console.log("TCP connection closed");
  });
});

server.listen(4000, "127.0.0.1", () => {
  console.log("Server listening on port 4000");
});
