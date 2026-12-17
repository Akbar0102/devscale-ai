import { Agent } from "@anvia/core";
import { getModel } from "./models";
import { getWeatherTool, type User } from "./tools";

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
  tools: [getWeather],
});

const response = await agent.generate({
  prompt: "What is the current weather in Tokyo?",
});

console.log(response.text);
