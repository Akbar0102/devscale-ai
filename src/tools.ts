import { createTool } from "@anvia/core";
import z from "zod";
import { createDemoSource } from "./datasource";

const source = await createDemoSource();

const kota = z.string().describe("Nama satu kota, contoh: Bandung");

const LOOKUP_DELAY_MS = 800;

export const lookupSpans: { start: number; end: number }[] = [];

async function lookup(sql: string, kota: string) {
  const start = performance.now();
  await Bun.sleep(LOOKUP_DELAY_MS);
  const rows = await source.query(sql, [kota]);
  lookupSpans.push({ start, end: performance.now() });

  return rows.length > 0
    ? rows
    : { error: `Tidak ada data untuk kota ${kota}` };
}

export const getSales = createTool({
  name: "get_sales",
  description:
    "Gunakan tool ini saat user ingin mengetahui omzet produk untuk satu kota",
  inputSchema: z.object({ kota }),
  handler: (ctx) =>
    lookup(
      `SELECT produk, SUM(omzet)::INTEGER AS omzet FROM mart_penjualan WHERE lower(kota) = lower(?) GROUP BY produk ORDER BY produk`,
      ctx.kota,
    ),
});

export const getTarget = createTool({
  name: "get_target",
  description: "Gunakan ini untuk mengambil nilai target omzet untuk satu kota",
  inputSchema: z.object({ kota }),
  handler: (ctx) =>
    lookup(
      "SELECT target FROM mart_target WHERE lower(kota) = lower(?)",
      ctx.kota,
    ),
});

export const updateTarget = createTool({
  name: "update_target",
  description:
    "Gunakan ini untuk mengubah nilai target satu kota. Mengubah data, butuh approval",
  inputSchema: z.object({
    kota,
    target: z.number().int().positive().describe("Target baru dalam rupiah"),
  }),
  requiresApproval: true,
  handler: async (ctx) => {
    const rows = await source.query(
      `UPDATE mart_target SET target = ? WHERE lower(kota) = lower(?) RETURNING kota, target`,
      [ctx.target, ctx.kota],
    );

    return rows[0] ?? { error: `Kota ${ctx.kota} tidak ditemukan.` };
  },
});
