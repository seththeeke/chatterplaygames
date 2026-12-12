import { logger } from "../../../logger";
import { createHealthService } from "../../../service/healthService";
import { createHealthHandler } from "./healthController";

/** Entry point of the `ChatterPlay-HealthApi-<Stage>` Lambda; STAGE is set by the ChatterPlayFunction construct. */
export const handler = createHealthHandler({
  health: createHealthService(process.env["STAGE"] ?? "UNKNOWN"),
  logger: logger.child({ bundle: "health" }),
});
