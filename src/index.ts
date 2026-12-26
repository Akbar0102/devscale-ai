import { confirm } from "@inquirer/prompts";
import { dataAgent } from "./data-agent";
import { lens } from "./lens";

const prompt =
  Bun.argv.slice(2).join(" ") ||
  "Bandingkan omzet dan target Jakarta, Bandung, Surabaya. Lalu ubah target Surabaya jadi 160000";

const runSettings = {
  toolConcurrency: 3,
  trace: {
    name: "data-chat",
    sessionId: crypto.randomUUID(),
    userId: "user123",
    tags: ["assignment-2", "data-agent"],
    version: "v1",
  },
};

async function printStream(stream: ReturnType<typeof dataAgent.stream>) {
  for await (const event of stream) {
    if (event.type === "tool_call") {
      const { toolName, input } = event.toolCall;
      console.log(`-> call ${toolName}`, JSON.stringify(input));
    } else if (event.type === "tool_result") {
      console.log(`<- result ${event.toolName}`);
    } else if (event.type === "text_delta") {
      process.stdout.write(event.delta);
    }
  }

  console.log();
  return stream.result;
}

try {
  console.log("🧑", prompt);
  // let response = await printStream(
  //   dataAgent.stream({ prompt, ...runSettings }),
  // );
  let response = await dataAgent.generate({ prompt, ...runSettings });
  let totalTokens = response.usage.totalTokens;

  while (
    response.type === "interaction" &&
    response.interaction.type === "tool-approval"
  ) {
    const tool = response.interaction;
    const approved = await confirm({
      message: `Agent akan menggunakan tool ${tool.toolName} ${JSON.stringify(tool.input)} setujui?`,
    });

    response = await dataAgent.generate({
      continuation: response.continuation,
      response: { type: "tool-approval", approved },
      ...runSettings,
    });

    totalTokens += response.usage.totalTokens;
  }

  console.log(response.text);
  console.log("tokens: ", totalTokens);

  const traceId = response.trace?.traceId;
  if (traceId) {
    const helpful = await confirm({ message: "Apakah jawaban membantu?" });
    await lens.score({
      traceId,
      name: "user-feedback",
      value: helpful ? 1 : 0,
      dataType: "BOOLEAN",
      source: "end_user",
    });
    console.log("traceId: ", traceId);
  }

  await lens.flush();
} finally {
  await lens.close();
}
