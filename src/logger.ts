import { createPinoLogger } from "@anvia/logger";

export const fileLogger = createPinoLogger({
  name: "my-agent",
  filePath: ".logs/anvia.ndjson",
});
