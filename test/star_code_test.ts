import { p2m } from "../js/star_code.ts";
import { every } from "../js/tick.ts";

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

Deno.test("p2m returns a 16x16 map", () => {
  const map = p2m("f".repeat(64));
  assert(map.length === 16, "rows");
  assert(map.every((row) => row.length === 16), "cols");
  assert(map.flat().every((v) => v === 1), "all filled");
});

Deno.test("p2m expands x/y/z shorthand", () => {
  // Z = ffffffff, z = 00000000
  const map = p2m("Z".repeat(4) + "z".repeat(4));
  assert(map[0].every((v) => v === 1), "first half filled");
  assert(map[15].every((v) => v === 0), "second half empty");
});

Deno.test("p2m falls back to a full map when too sparse", () => {
  const map = p2m("0".repeat(64));
  assert(map.flat().every((v) => v === 1), "fallback full");
});

Deno.test("every() runs and cancels", async () => {
  let count = 0;
  const cancel = every(10, () => count++);
  await new Promise((r) => setTimeout(r, 55));
  cancel();
  const stopped = count;
  assert(stopped >= 3, `expected >=3 ticks, got ${stopped}`);
  await new Promise((r) => setTimeout(r, 40));
  assert(count === stopped, "no ticks after cancel");
});
