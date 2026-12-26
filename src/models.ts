import { OpenAIClient } from "@anvia/openai";
import { GeminiClient } from "@anvia/gemini";

const baseUrl = Bun.env.OPENAI_BASE_URL;
const apiKey = Bun.env.OPENAI_API_KEY;

if (!baseUrl || !apiKey) {
  throw new Error("baseUrl and apiKey are empty");
}

const client = new OpenAIClient({ baseUrl, apiKey });
const ALLOWED_MODELS = ["deepseek-v4.1-flash-1017", "gpt-6-luna"] as const;

export async function getModel(modelId: string) {
  const allowed = ALLOWED_MODELS.find((id) => id === modelId);
  if (!allowed) throw new Error(`Model not allowed: ${modelId}`);

  const models = await client.listModels();
  console.log("models:", models.data.map((m) => m.id).join(", "));
  if (!models.data.some((m) => m.id === allowed)) {
    throw new Error(`Model not available on endpoint: ${allowed}`);
  }

  return client.completionModel({ modelId: allowed, api: "responses" });
}

export function getGeminiModel() {
  const apiKey = Bun.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is empty");

  return new GeminiClient({ apiKey }).completionModel({
    modelId: "gemini-3.5-flash-lite",
  });
}
