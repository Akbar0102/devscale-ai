import { Agent } from "@anvia/core";
import { getModel } from "./models";
import { getWeather } from "./tools";

const agent = new Agent({
  id: "my-assistant",
  model: getModel(),
  instructions: "You are a helpful assistant",
  maxTurns: 10,
  tools: [getWeather],
});

const response = await agent.generate({
  prompt: "What is the current weather in Bandung?",
});

console.log(response.text);
