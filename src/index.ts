import { Agent } from "@anvia/core";
import { getGeminiModel, getModel } from "./models";
import { getWeatherTool, refundOrder, type User } from "./tools";
import { confirm } from "@inquirer/prompts";
import { createLoggerObserver } from "@anvia/logger";
import { fileLogger } from "./logger";
import { lens, tracing } from "./lens";

const dbUser: User = {
  id: "1",
  email: "hello1@anvia.dev",
  role: "member",
};

const getWeather = getWeatherTool(dbUser);

const agent = new Agent({
  id: "my-assistant",
  model: getGeminiModel(),
  instructions: "You are a helpful assistant",
  maxTurns: 10,
  tools: [getWeather],
  controls: {
    // reasoningEffort: "low",
  },
  observability: {
    observers: {
      file: createLoggerObserver({ logger: fileLogger }),
      lens: tracing,
    },
  },
});

const SESSION_ID = "test123";
const USER_ID = "user1";

try {
  let response = await agent.generate({
    prompt: "What is the current weather in Surabaya? It is good for swimming?",
    // prompt: "Please refund my order ID123, $5",
    trace: {
      name: "chat-agent",
      sessionId: SESSION_ID,
      userId: USER_ID,
      tags: ["with-redaction"],
    },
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

  await lens.flush();
} finally {
  await lens.close();
}
