import { createTool } from "@anvia/core";
import z from "zod";

export const getWeather = createTool({
  name: "get_weather",
  description: "Use this when user asking about weather",
  inputSchema: z.object({
    location: z.string().describe("location of the city you need to get"),
  }),
  handler: (ctx) => {
    if (ctx.location.toLowerCase() === "tokyo") {
      throw new Error("error, due to high-volume request, try again in 60s");
    }

    return `Weather at ${ctx.location} is 28 degree`;
  },
});
