import { Pipeline } from "@anvia/core/pipeline";
import z from "zod";
import { Studio } from "@anvia/studio";

const pipelineInputSchema = z.object({
  idea: z.string().min(1),
});

const myPipeline = new Pipeline({
  id: "my-pipeline",
  inputSchema: pipelineInputSchema,
})
  .step({
    id: "convert-uppercase",
    run: (ctx) => {
      return ctx.input.idea.toUpperCase();
    },
  })
  .step({
    id: "convert-lowercase",
    run: (ctx) => {
      return ctx.input.toLocaleLowerCase();
    },
  });

const result = await myPipeline.run({
  input: {
    idea: "devScale iNDonesIa",
  },
});

new Studio([myPipeline]).start();

// console.log(result);
