/**
 * Custom Node server so we can attach Morgan HTTP request logging.
 * Use `npm run dev` / `npm run start`. For Vercel/serverless, use `npm run start:next`.
 */
const http = require("http");
const { parse } = require("url");
const next = require("next");
const express = require("express");
const morgan = require("morgan");

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOSTNAME || "localhost";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port, dir: __dirname });
const handle = app.getRequestHandler();

app.prepare()
  .then(() => {
    const expressApp = express();

    expressApp.use(
      morgan(dev ? "dev" : "combined", {
        skip: (req) => req.url?.startsWith("/_next/webpack-hmr") ?? false,
      }),
    );

    expressApp.all("*", (req, res) => {
      const parsedUrl = parse(req.url, true);
      return handle(req, res, parsedUrl);
    });

    const server = http.createServer(expressApp);

    server.listen(port, () => {
      console.log(`[server] Ready on http://${hostname}:${port} (morgan ${dev ? "dev" : "combined"})`);
    });
  })
  .catch((err) => {
    console.error("[server] Failed to start:", err);
    process.exit(1);
  });
