import { LensClient } from "@anvia/lens";

export const lens = new LensClient({
  serviceName: "belajar-lens",
  environment: Bun.env.ANVIA_LENS_ENVIRONMENT,
});

export const tracing = lens.observer({
  captureMode: "full",
  redactInputs: true,
  redactOutputs: true,
});

export const safeTracing = lens.observer({ captureMode: "safe" });
