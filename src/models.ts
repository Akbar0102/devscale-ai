import { OpenAIClient } from "@anvia/openai";

const baseUrl = Bun.env.OPENAI_BASE_URL;
const apiKey = Bun.env.OPENAI_API_KEY;

if (!baseUrl || !apiKey) {
  throw new Error("baseUrl and apiKey are empty");
}

const client = new OpenAIClient({ baseUrl, apiKey });

// list model
// const models = await client.listModels();

export function getModel(modelId?: string) {
  const model = client.completionModel({
    modelId: modelId ?? "gpt-6-luna",
    api: "chat",
  });

  return model;
}
