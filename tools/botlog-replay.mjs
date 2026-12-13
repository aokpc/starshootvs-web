#!/usr/bin/env node
// botlog CSV (?botlog=true で記録、downloadBotBattle() で取得) から
// 時間→弾・箱・構造物の位置を復元する。
//
// 使い方:
//   node tools/botlog-replay.mjs bot-battle.csv            # 全時刻をCSVで出力
//   node tools/botlog-replay.mjs bot-battle.csv --at 5000  # 5000ms時点の状態
//   node tools/botlog-replay.mjs bot-battle.csv --step 100 # 出力間隔ms (既定25)
//
// 出力CSV: time_ms,kind,side,id,x,y,detail
//   kind: shot / box / struct。座標は画面座標 (700x1000、プレイヤー下)。
// 弾の軌道は js/skill.ts の movefunc をそのまま実行して再現する。
// 発射時刻は記録時刻+100ms+delay (ゲーム内の予約仕様)。
// 箱は box_pattern_id から出現順・移動を再現し、着弾記録で耐久を減らす。
import { readFileSync } from "node:fs";
import { register } from "node:module";

register("./hooks.mjs", import.meta.url);
const { skill_list } = await import("../js/skill.ts");
const skillById = new Map(skill_list.map((s) => [s.id, s]));

// ---- 引数 ----
const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--"));
if (!file) {
  console.error("usage: node tools/botlog-replay.mjs <bot-battle.csv> [--at ms] [--step ms]");
  process.exit(1);
}
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? Number(args[i + 1]) : undefined;
};
const at = opt("--at");
const step = opt("--step") ?? 25;

// ---- CSV解析 ----
function parseCsv(text) {
  const rows = [];
  for (const line of text.trim().split("\n")) {
    const cells = [];
    let cur = "", quoted = false;
    for (const ch of line) {
      if (quoted) {
        if (ch === '"') quoted = false;
        else cur += ch;
      } else if (ch === '"') quoted = true;
      else if (ch === ",") { cells.push(cur); cur = ""; }
      else cur += ch;
    }
    cells.push(cur);
    rows.push(cells);
  }
  return rows;
}
const rows = parseCsv(readFileSync(file, "utf8"));
const meta = {};
const events = [];
for (const r of rows) {
  if (r[0] === "meta") meta[r[1]] = r[2];
  else if (/^\d+$/.test(r[0])) {
    const detail = {};
    for (const kv of (r[6] ?? "").split(" ")) {
      const [k, v] = kv.split("=");
      if (k && v !== undefined) detail[k] = isNaN(Number(v)) ? v : Number(v);
    }
    events.push({
      time: Number(r[0]), event: r[1], side: r[2],
      skillId: r[3] === "" ? undefined : Number(r[3]),
      skillName: r[4],
      shotIndex: r[5] === "" ? undefined : Number(r[5]),
      detail,
    });
  }
}
const lastTime = events.length ? events[events.length - 1].time : 0;
const endTime = at ?? lastTime + 2000;

// ---- 弾の復元 ----
// 弾の同一性: 発射イベントごとに skill_id+shot_index の組を作り、
// box_hit等の記録 (skill_id, shot_index) は直近の生存弾に対応付ける。
const shots = []; // {side, skillId, index, spawn, bx, by, extra, define, shotDef, removedAt}
const fakeStar = (position, y) => ({
  st: { position, y, d: 0, speed: 7, p: 0 },
  skill_select: [0, 0, 0], structures: [], mesmerized: false,
});
for (const e of events) {
  if (e.event !== "skill" && e.event !== "struct_skill") continue;
  const define = skillById.get(e.skillId);
  if (!define) continue;
  const sx = e.detail.x ?? 350, sy = e.detail.y ?? (e.side === "bot" ? 140 : 860);
  const bx = e.side === "bot" ? 700 - sx : sx;
  const by = e.side === "bot" ? 1000 - sy : sy;
  define.shots.forEach((shotDef, index) => {
    shots.push({
      side: e.side, skillId: e.skillId, index,
      spawn: e.time + 100 + (shotDef.delay ?? 0),
      bx, by, define, shotDef, removedAt: Infinity,
      extra: { count: e.detail.count ?? 1, cost: e.detail.cost ?? 0, y: by },
    });
  });
}
// 消失イベントの対応付け (kill/struct_killは倒された側の記録なので相手の弾)
for (const e of events) {
  if (!["box_hit", "box_destroy", "struct_kill", "kill"].includes(e.event)) continue;
  const shooter = (e.event === "kill" || e.event === "struct_kill")
    ? (e.side === "bot" ? "player" : "bot")
    : e.side;
  const candidates = shots.filter((s) =>
    s.side === shooter && s.skillId === e.skillId &&
    s.index === e.shotIndex && s.spawn <= e.time && s.removedAt > e.time
  );
  const shot = candidates[candidates.length - 1];
  if (!shot) continue;
  // box_hitはドリル弾だと消えない。後にも同じ弾の記録があれば存続とみなす
  if (e.event === "box_hit") {
    const later = events.some((o) =>
      o.time > e.time && o.skillId === e.skillId &&
      o.shotIndex === e.shotIndex &&
      ["box_hit", "box_destroy", "struct_kill", "kill"].includes(o.event)
    );
    if (later && !shot.shotDef.drill) {
      // 非ドリルなのに後続記録がある場合は別の同名弾。消さない
      continue;
    }
    if (later) continue;
  }
  shot.removedAt = e.time;
}

function shotPos(shot, time) {
  if (time < shot.spawn || time >= shot.removedAt) return undefined;
  const t = Math.floor((time - shot.spawn) / 25);
  const fakeGame = {
    start: 1, me: fakeStar(shot.bx, shot.by), enemy: fakeStar(350, 860),
    gs: { set() {}, boxHit() {} }, setStruct() {},
  };
  const fakeShot = {
    bx: shot.bx, by: shot.by, t, index: shot.index,
    isme: shot.side === "player",
    star: fakeGame.me, enemy: fakeGame.enemy, game: fakeGame,
    parent: { game: fakeGame, extra: shot.extra, define: shot.define },
    remove() {},
  };
  let result;
  try {
    result = shot.shotDef.func.call(fakeShot, t, shot.extra);
  } catch {
    return undefined;
  }
  if (!result || !result.every(Number.isFinite)) return undefined;
  const [mx, my, size] = result;
  // 自フレーム座標は (bx-mx, by-my) (js/Shot.ts と同じ)
  const x = shot.bx - mx, y = shot.by - my;
  if (x > 1400 || x < -700 || y < -1000 || y > 2000 || t > 4000) return undefined;
  return shot.side === "bot"
    ? { x: 700 - x, y: 1000 - y, size }
    : { x, y, size };
}

// ---- 箱の復元 ----
const gameSrc = readFileSync(new URL("../js/game.ts", import.meta.url), "utf8");
const boxRulesMatch = gameSrc.match(/export const box_rules[^=]*= (\[[\s\S]*?\n\]);/);
const boxRules = boxRulesMatch ? eval(boxRulesMatch[1]) : [];
const boxSpeeds = [2.4, 1.2, 0.8, 0.6];
const boxes = [];
{
  const pattern = boxRules[(Number(meta.box_pattern_id) || 0) % 5] ?? [];
  let spawn = 0;
  for (const [v, d, wait, yOff] of pattern) {
    spawn += wait * 3000;
    const dir = -d; // bot対戦は socket_side=1
    boxes.push({
      v, d: dir, spawn, y: 500 - yOff * 2,
      x0: dir === -1 ? 750 : -50, destroyedAt: Infinity, hits: [],
    });
  }
  // 着弾記録で耐久を減らす (記録座標に最も近い生存箱)
  for (const e of events) {
    if (e.event !== "box_hit" && e.event !== "box_destroy") continue;
    let best, bestDist = 1e9;
    for (const box of boxes) {
      if (e.time < box.spawn || e.time >= box.destroyedAt) continue;
      const x = box.x0 + box.d * boxSpeeds[box.v - 1] *
        Math.floor((e.time - box.spawn) / 25);
      const dist = Math.abs(x - (e.detail.x ?? x)) + Math.abs(box.y - (e.detail.y ?? box.y));
      if (dist < bestDist) { bestDist = dist; best = box; }
    }
    if (best) {
      best.hits.push(e.time);
      if (e.event === "box_destroy") best.destroyedAt = e.time;
    }
  }
}
function boxPos(box, time) {
  if (time < box.spawn || time >= box.destroyedAt) return undefined;
  const v = Math.max(1, box.v - box.hits.filter((h) => h <= time).length);
  const x = box.x0 + box.d * boxSpeeds[box.v - 1] *
    Math.floor((time - box.spawn) / 25);
  if (x > 800 || x < -100) return undefined;
  return { x, y: box.y, v };
}

// ---- 構造物の復元 ----
const structs = [];
for (const e of events) {
  if (e.event === "struct_place") {
    structs.push({
      side: e.side, id: e.detail.struct_id, name: e.skillName,
      x: e.detail.x, y: e.detail.y, from: e.time, until: Infinity,
    });
  } else if (e.event === "struct_kill") {
    const s = [...structs].reverse().find((s) =>
      s.side === e.side && s.id === e.detail.struct_id && s.until === Infinity
    );
    if (s) s.until = e.time;
  }
}

// ---- 出力 ----
const out = ["time_ms,kind,side,id,x,y,detail"];
const times = at !== undefined ? [at] : Array.from(
  { length: Math.floor(endTime / step) + 1 }, (_, i) => i * step,
);
for (const time of times) {
  for (const shot of shots) {
    const pos = shotPos(shot, time);
    if (pos) {
      out.push([
        time, "shot", shot.side, shot.skillId,
        Math.round(pos.x), Math.round(pos.y),
        `index=${shot.index} size=${pos.size}`,
      ].join(","));
    }
  }
  boxes.forEach((box, i) => {
    const pos = boxPos(box, time);
    if (pos) {
      out.push([
        time, "box", "", i, Math.round(pos.x), Math.round(pos.y), `v=${pos.v}`,
      ].join(","));
    }
  });
  for (const s of structs) {
    if (time >= s.from && time < s.until) {
      out.push([time, "struct", s.side, s.id, s.x, s.y, s.name].join(","));
    }
  }
}
console.log(out.join("\n"));
