import { Pipeline } from "@anvia/core/pipeline";
import z from "zod";
import { AskAiJson, AskAi } from "./shared";
import { createDemoSource } from "./datasource";

const source = await createDemoSource();

const Question = z.object({ question: z.string().min(1) });
const Sql = z.object({ sql: z.string() });

// Evaluator
function validateSql(sql: string): string | null {
  if (!/^\s*select\b/i.test(sql)) return "Hanya boleh SELECT.";
  if (/;\s*\S/.test(sql)) return "Hanya boleh satu query.";

  const tables = [...sql.matchAll(/\b(?:from|join)\s+(\w+)/gi)].map((m) =>
    m[1]!.toLowerCase(),
  );
  const bad = tables.find((t) => !source.allowedTables.includes(t));
  return bad ? `Tabel '${bad}' tidak diizinkan.` : null;
}

const sqlWriter = new Pipeline({
  id: "sql-writer",
  inputSchema: Question,
})
  .step({
    id: "draft",
    run: async ({ input }) => {
      const result = await AskAiJson(
        input.question,
        Sql,
        `Tulis satu query SQL DuckDB (select saja). Skema: ${source.schema}`,
      );
      return { question: input.question, ...Sql.parse(result.output) };
    },
  })
  .step({
    id: "validate",
    run: ({ input }) => {
      return { ...input, error: validateSql(input.sql) };
    },
  })
  .step({
    id: "revise",
    run: async ({ input }) => {
      if (!input.error) return input.sql;

      const result = await AskAiJson(
        input.sql,
        Sql,
        `Perbaiki SQL ini. Masalah ${input.error}. Skema ${source.schema}`,
      );

      const revised = Sql.parse(result.output).sql;

      const error = validateSql(revised);
      if (error) throw new Error(`SQL tetap tidak valid: ${error}`);
      return revised;
    },
  });

const result = await sqlWriter.run({
  input: { question: "Kota mana yang omzetnya paling besar?" },
  observer: {
    onEvent: (e) => console.log(`[sql-writer] ${e.type} ${e.node.id}`),
  },
});

console.log("SQL:", result.output);
console.log(await source.query(result.output));
