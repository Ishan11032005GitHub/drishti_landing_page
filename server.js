const http = require("http");
const fs = require("fs");
const path = require("path");

const port = Number(process.env.PORT || 8080);
const root = __dirname;
const allowedFiles = new Set(["index.html", "login.html", "styles.css", "app.js", "config.js"]);
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8"
};

const server = http.createServer((request, response) => {
  const pathname = request.url.split("?")[0] === "/" ? "index.html" : request.url.replace(/^\/+/, "").split("?")[0];
  if (!allowedFiles.has(pathname)) {
    response.writeHead(404, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ ok: false, error: "Not found" }));
    return;
  }

  const file = path.join(root, pathname);
  if (!fs.existsSync(file)) {
    response.writeHead(404, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ ok: false, error: "Not found" }));
    return;
  }

  response.writeHead(200, {
    "Content-Type": contentTypes[path.extname(file)] || "application/octet-stream",
    "Cache-Control": "no-cache"
  });
  fs.createReadStream(file).pipe(response);
});

server.listen(port, () => {
  console.log(`Drishti landing page listening on http://localhost:${port}`);
});
