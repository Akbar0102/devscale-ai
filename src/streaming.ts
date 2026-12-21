import { Agent } from "@anvia/core";
import { getModel } from "./models";
import { getWeatherTool, type User } from "./tools";

const dbUser: User = {
  id: "1",
  email: "world@anvia.dev",
  role: "member",
};

const getWeather = getWeatherTool(dbUser);

const agent = new Agent({
  id: "my-assistant",
  model: getModel(),
  instructions: "You are a helpful assistant",
  maxTurns: 10,
  tools: [getWeather],
});

const stream = agent.stream({
  prompt:
    "Hey, suggest top 5 hidden gem restaurant in Jakarta and tell me the weather",
});

for await (const event of stream) {
  if (event.type === "text_delta") {
    process.stdout.write(event.delta);
  } else if (event.type === "tool_call") {
    console.log(`calling tool: ${event.toolCall.toolName}`);
  }
}
