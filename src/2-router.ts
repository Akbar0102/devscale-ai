import { Pipeline } from "@anvia/core/pipeline";
import z from "zod";
import { AskAiJson, AskAi } from "./shared";

const inputSchema = z.object({
  userPrompt: z.string(),
});

const routingPipeline = new Pipeline({
  id: "routing-pipeline",
  inputSchema,
})
  .step({
    id: "intention-extraction",
    run: async ({ input }) => {
      const intention = await AskAiJson(
        `User prompt: ${input.userPrompt}`,
        z.object({
          intent: z.enum(["data", "other"]),
        }),
        "Tentukan apakah pertanyaan ini butuh ada penjualan (data) atau bukan (other).",
      );
      return {
        output: intention.output,
        userInput: input.userPrompt,
      };
    },
  })
  .step({
    id: "routing",
    run: async ({ input }) => {
      if (input.output.intent === "other") {
        const res = await AskAi(
          input.userInput,
          "Kamu asisten data penjualan. Jawab singkat dan ramah.",
        );

        return { intent: "other", userInput: input.userInput, reply: res.text };
      }

      // intent tipenya data -> lanjut ke pipeline SQL nantinya
      return { intent: "data", userInput: input.userInput, reply: null };
    },
  });

const userPrompts = [
  "Kota mana yang omzetnya paling besar?",
  "Total penjualan kopi bulan Maret berapa?",
  "Kamu bisa bantu apa saja?",
];

for (const up of userPrompts) {
  const result = await routingPipeline.run({ input: { userPrompt: up } });
  console.log(result.output);
}
