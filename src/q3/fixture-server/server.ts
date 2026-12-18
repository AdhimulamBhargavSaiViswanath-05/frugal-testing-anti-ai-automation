import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import pino from "pino";

const logger = pino({ level: "info" });
const app = express();
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const fixtureDirectory = path.resolve(currentDirectory, "../fixtures");

app.use(express.static(fixtureDirectory));
app.get("/", (_request, response) => {
  response.sendFile(path.join(fixtureDirectory, "index.html"));
});

const portValue = process.env.Q3_PORT ?? "3003";
const port = Number(portValue);
if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new Error(`Invalid Q3_PORT value: ${portValue}`);
}

app.listen(port, "127.0.0.1", () => {
  logger.info({ port, fixture: "q3" }, "Q3 fixture server started");
});
