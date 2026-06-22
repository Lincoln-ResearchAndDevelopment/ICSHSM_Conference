// ICSHSM 2026 — Plesk Node.js Starter File
// Plesk's Node.js Manager runs this file to boot the Next.js application.
// It reads the port from the environment (Plesk injects PORT automatically).

const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOST || "localhost";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  }).listen(port, hostname, () => {
    console.log(`> ICSHSM 2026 ready on http://${hostname}:${port}`);
  });
});
