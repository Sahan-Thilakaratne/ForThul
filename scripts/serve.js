"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");
const port = Number(process.env.PORT || 4173);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".mp3": "audio/mpeg",
};
http
  .createServer((request, response) => {
    let pathname;
    try {
      pathname = decodeURIComponent(
        new URL(request.url, "http://localhost").pathname,
      );
    } catch (_) {
      response.writeHead(400);
      response.end("Bad request");
      return;
    }
    if (pathname === "/ForThul" || pathname.startsWith("/ForThul/"))
      pathname = pathname.slice("/ForThul".length) || "/";
    if (pathname.endsWith("/")) pathname += "index.html";
    const file = path.resolve(root, "." + pathname);
    const relative = path.relative(root, file);
    if (
      relative.startsWith("..") ||
      path.isAbsolute(relative) ||
      relative.split(path.sep).some((part) => part.startsWith("."))
    ) {
      response.writeHead(403);
      response.end("Forbidden");
      return;
    }
    fs.stat(file, (error, stat) => {
      if (error || !stat.isFile()) {
        response.writeHead(404);
        response.end("Not found");
        return;
      }
      const headers = {
        "Content-Type": types[path.extname(file)] || "application/octet-stream",
        "Cache-Control": "no-cache",
        "Accept-Ranges": "bytes",
        "Content-Length": stat.size,
      };
      let start = 0;
      let end = stat.size - 1;
      let status = 200;
      if (request.headers.range) {
        const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range);
        if (range) {
          if (!range[1]) start = Math.max(0, stat.size - Number(range[2]));
          else start = Number(range[1]);
          if (range[1] && range[2]) end = Math.min(end, Number(range[2]));
        }
        if (
          !range ||
          (!range[1] && !range[2]) ||
          !Number.isSafeInteger(start) ||
          !Number.isSafeInteger(end) ||
          start > end ||
          start >= stat.size
        ) {
          response.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
          response.end();
          return;
        }
        status = 206;
        headers["Content-Range"] = `bytes ${start}-${end}/${stat.size}`;
        headers["Content-Length"] = end - start + 1;
      }
      response.writeHead(status, headers);
      if (request.method === "HEAD") response.end();
      else fs.createReadStream(file, { start, end }).pipe(response);
    });
  })
  .listen(port, "127.0.0.1", () =>
    console.log(`For Thulaa is ready at http://127.0.0.1:${port}/ForThul/`),
  );
