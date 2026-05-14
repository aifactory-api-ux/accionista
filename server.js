import path from "node:path";
import express from "express";
import cors from "cors";
import compression from "compression";
import morgan from "morgan";
import { createRequestHandler } from "@remix-run/express";
import process from "node:process";

import * as build from "./build/server/index.js";

const BUILD_DIR = path.join(import.meta.dirname, "build");

const app = express();

app.use(compression());

app.use(cors("*"));

// http://expressjs.com/en/advanced/best-practice-security.html#at-a-minimum-disable-x-powered-by-header
app.disable("x-powered-by");

app.use(
  '/',
  express.static(`${BUILD_DIR}/client`)
)


// Everything else (like favicon.ico) is cached for an hour. You may want to be
// more aggressive with this caching.
app.use(express.static("public", { maxAge: "1h" }));

app.use(morgan("tiny"));

app.get('/ping', (req, res) => {
  res.send('pong');
});

app.all(
  "*",
  process.env.NODE_ENV === "development"
    ? (req, res, next) => {
        return createRequestHandler({
          build: build,
          mode: process.env.NODE_ENV,
        })(req, res, next);
      }
    : createRequestHandler({
        build: build,
        mode: process.env.NODE_ENV,
      })
);

const port = process.env.PORT || 3004;

app.listen(port, () => {
  console.log('Entorno', process.env.NODE_ENV);
  console.log(`Express server listening on port ${port}`);
});
