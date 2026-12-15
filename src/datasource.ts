import { DuckDBInstance } from "@duckdb/node-api";

export interface DataSource {
  schema: string;
  allowedTables: string[];
  query(sql: string): Promise<Record<string, unknown>[]>;
}

export async function createDemoSource(): Promise<DataSource> {
  const db = await DuckDBInstance.create(":memory:");
  const conn = await db.connect();
  await conn.run(`
    CREATE TABLE mart_penjualan AS SELECT * FROM (VALUES
      ('2026-01-10','Jakarta','Kopi',120000),
      ('2026-01-15','Bandung','Teh',80000),
      ('2026-02-03','Jakarta','Teh',95000),
      ('2026-02-20','Surabaya','Kopi',150000),
      ('2026-03-07','Bandung','Kopi',110000),
      ('2026-03-18','Jakarta','Kopi',130000)
    ) t(tanggal, kota, produk, omzet)`);

  return {
    allowedTables: ["mart_penjualan"],
    schema:
      "mart_penjualan(tanggal DATE-string, kota TEXT, produk TEXT, omzet INTEGER)",
    async query(sql) {
      const r = await conn.runAndReadAll(sql);
      return r.getRowObjectsJson() as Record<string, unknown>[];
    },
  };
}
