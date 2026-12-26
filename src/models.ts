import { OpenAIClient } from "@anvia/openai";
import { GeminiClient } from "@anvia/gemini";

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
    modelId: modelId ?? "deepseek-v4.1-flash-1017",
    api: "chat",
  });

  return model;
}

export function getGeminiModel() {
  const apiKey = Bun.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is empty");

  return new GeminiClient({ apiKey }).completionModel({
    modelId: "gemini-3.5-flash-lite",
  });
}
