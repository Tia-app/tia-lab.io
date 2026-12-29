/* Minimal D1 stand-in on Node's built-in SQLite, running the real migration files. */
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";

export function createD1() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON");
  const dir = new URL("../migrations/", import.meta.url);
  for (const file of readdirSync(dir).sort()) sqlite.exec(readFileSync(new URL(file, dir), "utf8"));
  const statement = (sql, args = []) => ({
    bind: (...a) => statement(sql, a.map(v => v instanceof ArrayBuffer ? new Uint8Array(v) : v)), /* D1 takes ArrayBuffer for BLOBs */
    exec() {
      /* node:sqlite binds ?NNN by name, so map the positional list to numbered keys */
      const s = sqlite.prepare(sql), numbers = [...new Set([...sql.matchAll(/\?(\d+)/g)].map(m => +m[1]))];
      const named = Object.fromEntries(numbers.map(n => ["?" + n, args[n - 1]]));
      const params = numbers.length ? [named] : args;
      if (/^\s*select|returning/i.test(sql)) return { results: s.all(...params), meta: { changes: 0 } };
      const r = s.run(...params);
      return { results: [], meta: { changes: Number(r.changes) } };
    },
    async first() { return this.exec().results[0] ?? null; },
    async all() { return this.exec(); },
    async run() { return this.exec(); }
  });
  return {
    sqlite,
    prepare: sql => statement(sql),
    async batch(list) {
      sqlite.exec("BEGIN");
      try { const out = list.map(s => s.exec()); sqlite.exec("COMMIT"); return out; }
      catch (e) { sqlite.exec("ROLLBACK"); throw e; }
    }
  };
}
