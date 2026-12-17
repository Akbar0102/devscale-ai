import { createTool } from "@anvia/core";
import z from "zod";

export interface User {
  id: string;
  email: string;
  role: "admin" | "member";
}

export function getWeatherTool(user: User) {
  const getWeather = createTool({
    name: "get_weather",
    description: "Use this when user asking about weather",
    inputSchema: z.object({
      location: z.string().describe("location of the city you need to get"),
    }),
    handler: (ctx) => {
      if (user.email === "hello@anvia.dev") {
        // handle abstraksi tool, agar tidak masuk ke llm
        console.log("error-email");
        throw new Error("This email doesn't have previlege to using the tool");
      }

      if (ctx.location.toLowerCase() === "tokyo") {
        throw new Error("error, due to high-volume request, try again in 60s");
      }

      return `Weather at ${ctx.location} is 28 degree`;
    },
  });

  return getWeather;
}
