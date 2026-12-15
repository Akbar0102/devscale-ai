import { Pipeline } from "@anvia/core/pipeline";
import z from "zod";
import { AskAi } from "./shared";
import { createDemoSource } from "./datasource";

const source = await createDemoSource();

const ResultSchema = z.object({
  question: z.string().min(1),
  sql: z.string().min(1),
});

const explainerPipeline = new Pipeline({
  id: "explainer-pipeline",
  inputSchema: ResultSchema,
})
  .step({
    id: "run-query",
    run: async ({ input }) => {
      const rows = await source.query(input.sql);
      return { question: input.question, rows };
    },
  })
  .step({
    id: "explain",
    run: async ({ input }) => {
      const res = await AskAi(
        `Pertanyaan: ${input.question}\nData: ${JSON.stringify(input.rows)}`,
        "Jawab pertanyaan berdasarkan data ini, bahasa Indonesia, singkat.",
      );
      return res.text;
    },
  })
  .step({
    id: "insight",
    run: async ({ input: answer }) => {
      const res = await AskAi(
        answer,
        "Beri satu kalimat insight/saran tindak lanjut.",
      );
      return `${answer}\nInsight: ${res.text}`;
    },
  });

const result = await explainerPipeline.run({
  input: {
    question: "Kota mana yang omzetnya paling besar?",
    sql: "SELECT kota, SUM(omzet) AS total FROM mart_penjualan GROUP BY kota ORDER BY total DESC",
  },
  observer: {
    onEvent: (e) => console.log(`[explainer] ${e.type} ${e.node.id}`),
  },
});

console.log("🤖", result.output);
