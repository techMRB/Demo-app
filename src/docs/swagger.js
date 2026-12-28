import { readFileSync } from "fs";
import swaggerUi from "swagger-ui-express";
import { parse } from "yaml";

const specUrl = new URL("./openapi.yaml", import.meta.url);

const openapi = parse(readFileSync(specUrl, "utf8"));

export function mountSwagger(app) {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openapi));
}
