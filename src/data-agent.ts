import { Agent } from "@anvia/core";
import { getGeminiModel, getModel } from "./models";
import { confirm } from "@inquirer/prompts";
import { createLoggerObserver } from "@anvia/logger";
import { fileLogger } from "./logger";
import { lens, safeTracing, tracing } from "./lens";
import { getSales, getTarget, updateTarget } from "./tools";

export const dataAgent = new Agent({
  id: "data-agent",
  // model: await getModel(Bun.env.MODEL_ID ?? "gpt-6-luna"),
  model: getGeminiModel(),
  instructions: `Kamu analis data penjualan. Jawab singkat dalam bahasa Indonesia.
  Selalu ambil angka dari tool, jangan menebak. Panggil semua lookup yang dibutuhkan sekaligus dalam satu giliran.
  Kalau user minta mengubah target, langsung panggil update_target; sistem yang akan meminta approval.`,
  maxTurns: 6,
  tools: [getSales, getTarget, updateTarget],
  controls: {
    // reasoningEffort: "medium",
  },
  observability: {
    observers: {
      file: createLoggerObserver({ logger: fileLogger }),
      lens: tracing,
    },
    primaryTrace: "lens",
  },
});

// const SESSION_ID = "test123";
// const USER_ID = "user1";

// try {
//   let response = await agent.generate({
//     prompt: "What is the current weather in Surabaya? It is good for swimming?",
//     // prompt: "Please refund my order ID123, $5",
//     trace: {
//       name: "chat-agent",
//       sessionId: SESSION_ID,
//       userId: USER_ID,
//       tags: ["with-redaction"],
//     },
//   });

//   while (
//     response.type === "interaction" &&
//     response.interaction.type === "tool-approval"
//   ) {
//     const tool = response.interaction;
//     // handle interaksi dari tool
//     const approved = await confirm({
//       message: `Agent wanted to call tool ${tool.toolName} approved?`,
//     });

//     response = await agent.generate({
//       continuation: response.continuation,
//       response: { type: "tool-approval", approved },
//     });
//   }

//   if (response.type === "response") {
//     console.log(response.text);
//   }

//   await lens.flush();
// } finally {
//   await lens.close();
// }
