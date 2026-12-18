import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import pino from "pino";
import { z } from "zod";

const logger = pino({ level: "info" });
const app = express();
app.use(express.json());

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const appDirectory = path.resolve(currentDirectory, "../app");

const products = [
  {
    id: "trail-runner",
    name: "Trail Runner",
    price: 129.99,
    sizes: ["7", "8", "9", "10"],
  },
  {
    id: "urban-walker",
    name: "Urban Walker",
    price: 94.5,
    sizes: ["7", "8", "9", "10"],
  },
] as const;

const quantityRequestSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive(),
});

app.get("/api/products", (_request, response) => {
  response.json(products);
});

app.put("/api/cart/quantity", (request, response) => {
  const result = quantityRequestSchema.safeParse(request.body);
  if (!result.success) {
    logger.warn({ path: request.path, reason: "invalid_quantity_request" });
    response.status(400).json({ status: "error", message: "Invalid quantity request" });
    return;
  }

  const product = products.find((candidate) => candidate.id === result.data.productId);
  if (!product) {
    logger.warn({ path: request.path, reason: "unknown_product" });
    response.status(404).json({ status: "error", message: "Product not found" });
    return;
  }

  response.json({
    quantity: result.data.quantity,
    lineTotal: product.price * result.data.quantity,
    status: "ok",
  });
});

app.use(express.static(appDirectory));
app.get("/", (_request, response) => {
  response.sendFile(path.join(appDirectory, "index.html"));
});

const portValue = process.env.Q1_PORT ?? "3001";
const port = Number(portValue);
if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new Error(`Invalid Q1_PORT value: ${portValue}`);
}

app.listen(port, "127.0.0.1", () => {
  logger.info({ port, fixture: "q1" }, "Q1 fixture server started");
});
