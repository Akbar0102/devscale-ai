import { Agent } from "@anvia/core";
import { getModel } from "./models";
import { getWeatherTool, refundOrder, type User } from "./tools";
import { confirm } from "@inquirer/prompts";
import { createLoggerObserver } from "@anvia/logger";
import { fileLogger } from "./logger";

const dbUser: User = {
  id: "1",
  email: "hello@anvia.dev",
  role: "member",
};

const getWeather = getWeatherTool(dbUser);

const agent = new Agent({
  id: "my-assistant",
  model: getModel(),
  instructions: "You are a helpful assistant",
  maxTurns: 10,
  tools: [refundOrder],
  observability: {
    observers: {
      file: createLoggerObserver({ logger: fileLogger }),
    },
  },
});

let response = await agent.generate({
  // prompt: "What is the current weather in Tokyo?",
  prompt: "Please refund my order ID123, $5",
});

while (
  response.type === "interaction" &&
  response.interaction.type === "tool-approval"
) {
  const tool = response.interaction;
  // handle interaksi dari tool
  const approved = await confirm({
    message: `Agent wanted to call tool ${tool.toolName} approved?`,
  });

  response = await agent.generate({
    continuation: response.continuation,
    response: { type: "tool-approval", approved },
  });
}

if (response.type === "response") {
  console.log(response.text);
}
