// クライアント内で動作するbot。GameTransport を実装し、
// GameSocket にそのまま入れる (gs.init(new BotSocket(game), box))。
// プレイヤー側からは通常の対戦相手と同じイベントが届く。
//
// ロジック:
// - 相手の弾が当たる軌道なら避ける (最優先)
// - 箱を攻撃してPを出す (Pが足りない間は箱優先)
// - 自分側に落ちてくるPを回収する
// - Pが揃ったら相手の少し先に合わせて移動し、技3のコストが貯まるまで待って打つ
//
// 人間プレイヤーのクライアントが担う判定のうち、bot側の分はここで行う:
// - botの弾が箱に当たった -> boxHit (+ shotDel) を送る
// - botがPを取った -> st(p) + boxHit type1 を送る
// - プレイヤーの弾がbotに当たった -> lose を送る
// - 構造物スキル: 設置 (struct)・定期発射 (skillstruct)・被弾 (onhit/rmstruct)
//   は所有者側の判定なので、bot側で構造物をシミュレーションして送る
// 座標はbot自身のフレーム (position/y) で持ち、画面座標とは
// 点対称 (700-x, 1000-y) で変換する。

import type { Game } from "./game.ts";
import type { GameTransport } from "./P2PSocket.ts";
import { chara_list, skillById } from "./skill.ts";
import { structs } from "./struct.ts";
import { box_speeds } from "./state.ts";
import { every } from "./tick.ts";
import type { GameEvent, SkillDef, StructureDef } from "./types.ts";

// ?botlog=true のとき、bot対戦のタイムラインをCSVで記録する (最新1回のみ)。
// window.downloadBotBattle() でダウンロードできる。
const BOTLOG_KEY = "starshoot-botlog-csv";

export class BotBattleLog {
  private rows: string[] = [];
  private startAt = Date.now();
  constructor(private bot: BotSocket) {}

  private esc(v: unknown): string {
    const text = String(v ?? "");
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }
  private add(
    event: string,
    side: "player" | "bot",
    skillId: number | "",
    skillName: string,
    shotIndex: number | "",
    detail: string,
  ) {
    const time = Date.now() - this.startAt;
    this.rows.push(
      [time, event, side, skillId, skillName, shotIndex, detail]
        .map((v) => this.esc(v)).join(","),
    );
    this.save();
  }
  private save() {
    const game = this.bot.gameRef;
    const meta = [
      ["meta", "box_pattern_id", game.codeHash],
      ["meta", "player_chara", game.me.i],
      ["meta", "player_skills", game.me.skill_select.join(";")],
      ["meta", "bot_chara", this.bot.charaId],
      ["meta", "bot_skills", this.bot.skillIds.join(";")],
      ["time_ms", "event", "side", "skill_id", "skill_name", "shot_index", "detail"],
    ].map((r) => r.map((v) => this.esc(v)).join(","));
    try {
      localStorage.setItem(BOTLOG_KEY, [...meta, ...this.rows].join("\n"));
    } catch (_e) { /* 保存できなくても続ける */ }
  }
  battleStart() {
    this.startAt = Date.now();
    this.save();
  }
  skill(side: "player" | "bot", skillId: number, detail: string) {
    this.add("skill", side, skillId, skillById(skillId).name, "", detail);
  }
  boxHit(
    side: "player" | "bot",
    box: { v: number; x: number; y: number },
    shot: { index: number; parent: { define: SkillDef } },
  ) {
    const detail = `box_v=${box.v} x=${Math.round(box.x)} y=${Math.round(box.y)}`;
    this.add(
      "box_hit", side, shot.parent.define.id, shot.parent.define.name,
      shot.index, detail,
    );
    if (box.v === 1) {
      this.add(
        "box_destroy", side, shot.parent.define.id, shot.parent.define.name,
        shot.index, detail,
      );
    }
  }
  pGain(side: "player" | "bot", p: { x: number; y: number }) {
    this.add("p_gain", side, "", "", "", `x=${Math.round(p.x)} y=${Math.round(p.y)}`);
  }
  structPlace(
    side: "player" | "bot",
    type: number,
    id: number,
    x: number,
    y: number,
  ) {
    this.add(
      "struct_place", side, "", structs[type]?.name ?? "", "",
      `struct_type=${type} struct_id=${id} x=${Math.round(x)} y=${Math.round(y)}`,
    );
  }
  structSkill(
    side: "player" | "bot",
    structId: number,
    skillId: number,
    detail = "",
  ) {
    this.add(
      "struct_skill", side, skillId, skillById(skillId).name, "",
      `struct_id=${structId} ${detail}`.trim(),
    );
  }
  structKill(
    side: "player" | "bot",
    struct: { id: number; define: StructureDef },
    shot: { index: number; parent: { define: SkillDef } },
  ) {
    this.add(
      "struct_kill", side, shot.parent.define.id, shot.parent.define.name,
      shot.index, `struct_id=${struct.id} struct_name=${struct.define.name}`,
    );
  }
  kill(
    side: "player" | "bot",
    shot?: { index: number; parent: { define: SkillDef } },
  ) {
    this.add(
      "kill", side, shot?.parent.define.id ?? "",
      shot?.parent.define.name ?? "", shot?.index ?? "", "",
    );
  }
}

if (typeof window !== "undefined") {
  (window as any).downloadBotBattle = () => {
    const csv = localStorage.getItem(BOTLOG_KEY);
    if (!csv) {
      alert("bot対戦の記録がありません (?botlog=true で対戦してください)");
      return;
    }
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "bot-battle.csv";
    a.click();
    URL.revokeObjectURL(url);
  };
}

export interface BotOptions {
  chara?: number;
  skillSelect?: [number, number, number];
  name?: string;
}

interface BotStruct {
  id: number;
  type: number;
  define: StructureDef;
  x: number;
  extra?: Record<string, number>;
  alive: boolean;
  skillcount: number;
  cancelInterval?: () => void;
  chien0Timer?: ReturnType<typeof setTimeout>;
}

const COST_SPEED = 0.5; // 10msあたり (game.ts の cost_speed と同じ)
const SKILL_DELAY = 400; // game.ts の skill_delay と同じ

export class BotSocket extends EventTarget implements GameTransport {
  // GameSocket.init は isOfferer のときに開始時刻を送るので true にする
  isOfferer = true;
  // botの状態 (自身のフレーム)
  position = 350;
  y = 860;
  d = 0;
  speed = 7;
  p = 0;
  cost = 0;
  active = false;
  dead = false;

  private chara: number;
  private skillSelect: [number, number, number];
  private botName: string;
  private skills;
  private skillcount = [0, 0, 0];
  private cooldownUntil = [0, 0, 0];
  private battleStartAt = 0;
  private closed = false;
  private cancelTick?: () => void;
  private lastStAt = 0;
  private lastSt = "";
  private handledShots = new WeakSet<object>();
  private shotPrev = new WeakMap<object, { x: number; y: number; t: number }>();
  // ロックオン中の箱。壊れるか画面外へ出るまで狙い続ける
  private lockedBox?: { allive: boolean; x: number; y: number; d: number; v: number };
  private drillHits = new WeakMap<object, Map<object, number>>();
  // bot側でシミュレーションする構造物 (index = 構造物id)
  private structures: BotStruct[] = [];
  private structHitShots = new WeakSet<object>();
  private dodgeLatch?: {
    shot: { removed: boolean; y: number };
    position: number;
  };

  log?: BotBattleLog;
  get gameRef() {
    return this.game;
  }
  get charaId() {
    return this.chara;
  }
  get skillIds() {
    return this.skillSelect;
  }

  constructor(private game: Game, options: BotOptions = {}) {
    super();
    // キャラはランダム、技は各スロットの1番上のもの
    this.chara = options.chara ??
      Math.floor(Math.random() * chara_list.length);
    const def = chara_list[this.chara];
    this.skillSelect = options.skillSelect ?? [
      def.skill1[0] ?? chara_list[0].skill1[0],
      def.skill2[0] ?? chara_list[0].skill2[0],
      def.skill3[0] ?? chara_list[0].skill3[0],
    ];
    this.botName = options.name ?? "BOT";
    this.skills = this.skillSelect.map((id) => skillById(id));
    if (new URLSearchParams(location.search).get("botlog") === "true") {
      this.log = new BotBattleLog(this);
      (game as any).botLogRecorder = this.log;
    }
    // GameSocket.init がリスナーを張った後に名乗りを上げる
    queueMicrotask(() => {
      this.emit({ name: this.botName });
      this.emit({
        set: {
          i: this.chara,
          custom: [],
          skill_select: this.skillSelect,
          cost: 0,
        } as GameEvent["set"],
      });
      this.emitSt(true);
    });
    this.cancelTick = every(25, () => this.tick());
  }

  toPeerTime(t: number): number {
    return t; // 同じ時計
  }

  // プレイヤー -> bot のイベント
  send(data: GameEvent) {
    if (data.skillBegin) {
      const skill = this.game.me.skill[data.skillBegin.target];
      if (skill) {
        this.log?.skill(
          "player",
          skill.id,
          `slot=${data.skillBegin.target} count=${data.skillBegin.extra?.count} cost=${data.skillBegin.extra?.cost ?? 0} ` +
            `x=${Math.round(this.game.me.st.position)} y=${Math.round(this.game.me.st.y)}`,
        );
      }
    }
    if (data.struct) {
      this.log?.structPlace(
        "player", data.struct.type, data.struct.id, data.struct.x,
        this.game.me.st.y - 70,
      );
    }
    if (data.skillstruct) {
      const struct = this.game.me.structures[data.skillstruct.id];
      this.log?.structSkill(
        "player", data.skillstruct.id, data.skillstruct.skillid,
        `count=${data.skillstruct.extra?.count}` +
          (struct
            ? ` x=${Math.round(struct.x)} y=${Math.round(this.game.me.st.y - 70)}`
            : ""),
      );
    }
    if (data.lose) {
      this.active = false;
      this.clearStructures();
      return;
    }
    if (data.start) {
      // プレイヤー側 init の1秒後 (start=1) から動き出す
      const begin = data.start + 1000;
      setTimeout(() => {
        if (this.closed) return;
        this.position = 350;
        this.y = 860;
        this.d = 0;
        this.speed = 7;
        this.p = 0;
        this.cost = 0;
        this.skillcount = [0, 0, 0];
        this.cooldownUntil = [0, 0, 0];
        this.dead = false;
        this.clearStructures();
        this.battleStartAt = Date.now();
        this.log?.battleStart();
        this.active = true;
        this.emitSt(true);
      }, Math.max(0, begin - Date.now()));
    }
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    this.active = false;
    this.clearStructures();
    this.cancelTick?.();
    this.dispatchEvent(new Event("close"));
  }

  private emit(event: Omit<GameEvent, "on">) {
    if (this.closed) return;
    this.dispatchEvent(
      new MessageEvent("message", {
        data: { ...event, on: Date.now() } as GameEvent,
      }),
    );
  }

  private emitSt(force = false) {
    const st = {
      position: Math.round(this.position),
      y: Math.round(this.y),
      d: this.d,
      speed: this.speed,
      p: this.p,
      cost_speed: COST_SPEED,
      canShot: this.cooldownUntil.map((t) =>
        Date.now() >= t ? 1 : 0
      ) as [number, number, number],
    };
    const key = JSON.stringify(st);
    if (!force && key === this.lastSt) return;
    if (!force && Date.now() - this.lastStAt < 100) return;
    this.lastSt = key;
    this.lastStAt = Date.now();
    this.emit({ st });
  }

  private get screenX() {
    return 700 - this.position;
  }
  private get screenY() {
    return 1000 - this.y;
  }

  private canFire(n: number): boolean {
    if (Date.now() < this.cooldownUntil[n]) return false;
    if (this.skills[n].X) {
      if (this.cost < 100) return false;
    } else if (this.cost < this.skills[n].cost * 100) return false;
    if (n === 1 && this.p < this.skills[1].p) return false;
    if (n === 2 && this.p < this.skills[1].p + this.skills[2].p) return false;
    return true;
  }

  private fire(n: number) {
    let extraCost = 0;
    if (this.skills[n].X) {
      extraCost = Math.floor(this.cost / 100);
      this.cost -= extraCost * 100;
    } else {
      this.cost -= this.skills[n].cost * 100;
    }
    this.cooldownUntil[n] = Date.now() + SKILL_DELAY;
    this.skillcount[n]++;
    const extra = { cost: extraCost, count: this.skillcount[n], y: this.y };
    this.log?.skill(
      "bot", this.skills[n].id,
      `slot=${n} count=${this.skillcount[n]} cost=${extraCost} ` +
        `x=${Math.round(this.screenX)} y=${Math.round(this.screenY)}`,
    );
    this.emit({
      skillBegin: { target: n, on: Date.now() + 100, extra },
      set: { cost: this.cost },
    });
    // 弾が生成される時刻に、構造物設置などのeffectと
    // 構造物のonparentskillをbot側で実行する
    const skill = this.skills[n];
    setTimeout(() => {
      if (this.closed || !this.active) return;
      this.runSkillEffects(skill, extra);
      for (const st of this.structures) {
        if (st?.alive && st.define.onparentskill) {
          st.define.onparentskill.call(
            this.structThis(st) as any,
            { define: skill } as any,
          );
        }
      }
    }, 100);
  }

  private tick() {
    if (!this.active || this.dead || this.game.start !== 1) return;
    // コスト回復と60秒後の前進 (プレイヤー側と同じ)
    this.cost = Math.min(1000, this.cost + COST_SPEED * 2.5);
    if (Date.now() - this.battleStartAt > 60000 && this.y > 550) {
      this.y = Math.max(550, this.y - 0.05);
    }

    if (this.checkHitByPlayer()) return;
    this.checkStructHits();
    this.checkBoxHits();
    this.collectP();

    const target = this.decideTarget();
    const dx = target.position - this.position;
    this.d = Math.abs(dx) < 6 ? 0 : Math.sign(dx);

    this.decideFire(target);

    const next = this.position + (this.d * this.speed) / 10 * 2.5;
    if (next > 50 && next < 650) this.position = next;
    this.emitSt();
  }

  // 移動目標を決める。優先順位: 弾回避 > P回収 > 箱攻撃 (P不足時) > 相手
  private decideTarget(): {
    mode: "dodge" | "p" | "box" | "player";
    position: number;
    boxPredX?: number;
  } {
    const game = this.game;
    const dodge = this.dodgeTarget();
    if (dodge !== undefined) return { mode: "dodge", position: dodge };
    // 自分側に来るP (d=-1) のうち間に合うもの
    let bestP: { position: number; time: number } | undefined;
    for (const p of game.on_p) {
      if (p.d !== -1 || p.removed) continue;
      if (p.y < this.screenY - 40) continue; // 通り過ぎた
      const position = 700 - p.x;
      const timeBot = Math.abs(position - this.position) /
        (this.speed * 10) * 1000;
      const timeP = (p.y - this.screenY) / (1.6 / 25);
      if (timeBot > timeP + 500) continue;
      if (!bestP || timeBot < bestP.time) bestP = { position, time: timeBot };
    }
    if (bestP) return { mode: "p", position: bestP.position };

    const needP = this.p < this.skills[1].p + this.skills[2].p;
    if (needP) {
      const box = this.pickBox();
      if (box) return { mode: "box", ...box };
    }
    // 相手の少し先を狙う
    const me = game.me.st;
    return { mode: "player", position: 700 - (me.position + me.d * 30) };
  }

  // 相手の弾の軌道を予測し、当たるなら避ける移動先を返す。
  // 弾の速度は前回位置との差分から求める (曲がる弾にも追従する)。
  private dodgeTarget(): number | undefined {
    // 回避中は逃げ先を固定する (軌道を横切るたびに方向が反転して当たるのを防ぐ)
    const latch = this.dodgeLatch;
    if (latch && !latch.shot.removed && latch.shot.y > this.screenY - 50) {
      return latch.position;
    }
    this.dodgeLatch = undefined;
    const now = Date.now();
    let threat: { predX: number; time: number; shot: object } | undefined;
    for (const skill of Object.values(this.game.me.skills)) {
      for (const shot of skill.shots) {
        if (!shot || shot.removed || shot.t === 0) continue;
        const prev = this.shotPrev.get(shot);
        this.shotPrev.set(shot, { x: shot.x, y: shot.y, t: now });
        if (!prev || now === prev.t) continue;
        const vx = (shot.x - prev.x) / (now - prev.t);
        const vy = (shot.y - prev.y) / (now - prev.t);
        if (vy >= -0.01) continue; // botへ近づいていない
        const time = (this.screenY - shot.y) / vy; // botの高さに届くまで
        if (time < 0 || time > 1200) continue;
        const predX = shot.x + vx * time;
        if (Math.abs(predX - this.screenX) > 100) continue;
        if (!threat || time < threat.time) threat = { predX, time, shot };
      }
    }
    if (!threat) return undefined;
    // 弾の反対側へ逃げる (画面左へ逃げる = positionを増やす)。
    // 端では反転せず端で止まる (反転すると軌道を横切って当たる)。
    // 端でも弾に近すぎる場合だけ反対側へ逃げる。
    const away = threat.predX > this.screenX ? 300 : -300;
    let position = Math.max(60, Math.min(640, this.position + away));
    if (Math.abs(700 - position - threat.predX) < 60) {
      position = Math.max(60, Math.min(640, this.position - away));
    }
    this.dodgeLatch = { shot: threat.shot as any, position };
    return position;
  }

  // 箱の迎撃点 (弾が届く頃の箱の画面xと、そこへ合わせる移動先)
  private boxAim(
    box: { x: number; y: number; d: number; v: number },
  ): { position: number; boxPredX: number } | undefined {
    // 技1 (dFunc(0,17) = 6.8/tick) が箱の高さまで届くtick数 + 0.5秒先を狙う
    const travelTicks = Math.max(0, (box.y - this.screenY) / 6.8) + 20;
    const boxPredX = box.x + box.d * box_speeds[box.v - 1] * travelTicks;
    if (boxPredX < 40 || boxPredX > 660) return undefined;
    return { position: 700 - boxPredX, boxPredX };
  }

  // 攻撃する箱を選ぶ。ロックオン中はその箱を狙い続ける
  private pickBox(): { position: number; boxPredX: number } | undefined {
    const locked = this.lockedBox;
    if (locked?.allive && locked.x >= -60 && locked.x <= 760) {
      const aim = this.boxAim(locked);
      if (aim) return aim;
    }
    this.lockedBox = undefined;
    let best:
      | {
        position: number;
        boxPredX: number;
        score: number;
        box: typeof locked;
      }
      | undefined;
    for (const box of this.game.on_box) {
      if (!box.allive || box.x < -60 || box.x > 760) continue;
      const aim = this.boxAim(box);
      if (!aim) continue;
      // 近くて残り耐久が少ない箱を優先
      const score = Math.abs(aim.position - this.position) + (box.v - 1) * 60;
      if (!best || score < best.score) best = { ...aim, score, box };
    }
    if (best) this.lockedBox = best.box;
    return best;
  }

  private decideFire(
    target: { mode: string; boxPredX?: number },
  ) {
    const alignedPlayer = Math.abs(this.screenX - this.game.me.st.position);
    if (this.p >= this.skills[1].p + this.skills[2].p) {
      // Pが揃ったら技3のコストが貯まるまで待ち、合ったときに打つ
      const costReady = this.skills[2].X
        ? this.cost >= 1000
        : this.canFire(2);
      if (costReady && this.canFire(2) && alignedPlayer < 35) {
        this.fire(2);
      }
      return;
    }
    // 技2はPが揃うまで撃たない (箱攻撃にコストを回す)
    // 技1: 箱の迎撃点に合ったら撃つ。箱が無ければ相手へ
    if (this.canFire(0)) {
      if (
        target.mode === "box" && target.boxPredX !== undefined &&
        Math.abs(this.screenX - target.boxPredX) < 24
      ) {
        return this.fire(0);
      }
      if (target.mode !== "box" && alignedPlayer < 24 && this.cost >= 400) {
        return this.fire(0);
      }
    }
  }

  // botの弾が箱に当たった判定 (プレイヤー画面の弾座標で見る)
  private checkBoxHits() {
    const game = this.game;
    for (const skill of Object.values(game.enemy.skills)) {
      for (const shot of skill.shots) {
        if (!shot || shot.removed || shot.t === 0) continue;
        if (this.handledShots.has(shot)) continue;
        const drill = skill.define.shots[shot.index]?.drill;
        for (const box of game.on_box) {
          if (!box.allive) continue;
          // bot側は箱の判定を大きめにする (プレイヤー側は約33)
          if (!box.ishit(shot.x, shot.y, 50)) continue;
          if (drill) {
            let hits = this.drillHits.get(shot);
            if (!hits) this.drillHits.set(shot, hits = new Map());
            if (Date.now() - (hits.get(box) ?? 0) < 1000) continue;
            hits.set(box, Date.now());
          }
          this.log?.boxHit("bot", box, shot);
          this.emit({
            boxHit: {
              type: 0,
              value: box.v,
              id: game.on_box.indexOf(box),
            },
          });
          if (!drill) {
            this.handledShots.add(shot);
            this.emit({
              shotDel: { skillId: skill.id, index: shot.index },
            });
            break;
          }
        }
      }
    }
  }

  // 自分側に来たPの回収
  private collectP() {
    for (const p of this.game.on_p) {
      if (p.d !== -1 || p.removed) continue;
      if (
        Math.abs(p.x - this.screenX) < 46 &&
        Math.abs(p.y - this.screenY) < 46
      ) {
        this.p++;
        this.speed += 0.3;
        this.log?.pGain("bot", p);
        this.emit({
          boxHit: { type: 1, id: this.game.on_box.indexOf(p.parent) },
        });
        if (!p.removed) p.remove();
        this.emitSt(true);
      }
    }
  }


  // ---- 構造物シミュレーション ----
  // 人間相手なら所有者クライアントがやる設置・定期発射・被弾判定をbotが行い、
  // struct / skillstruct / rmstruct イベントとして送る。

  private clearStructures() {
    for (const st of this.structures) {
      if (!st) continue;
      st.alive = false;
      st.cancelInterval?.();
      if (st.chien0Timer) clearTimeout(st.chien0Timer);
    }
    this.structures = [];
  }

  // effectコールバック用の偽game。setStructだけbotの設置に繋ぎ、
  // それ以外 (きえる/ウインク/へんしん等) は偽star上で無害に実行させる。
  // プレイヤー画面側のeffect (isme=false) が本物の表示・反転を担う。
  private fakeGame() {
    const bot = this;
    const fakeStar = () => ({
      star: { alpha: 1 },
      mesmerized: false,
      skill_select: [...bot.skillSelect],
      skill: bot.skills,
      skill_gage: [{ innerText: "" }, { innerText: "" }, { innerText: "" }],
      skill_gage_cost: [
        { innerText: "", innerHTML: "" },
        { innerText: "", innerHTML: "" },
        { innerText: "", innerHTML: "" },
      ],
      st: {
        position: bot.position,
        y: bot.y,
        d: bot.d,
        speed: bot.speed,
        p: bot.p,
        cost_speed: COST_SPEED,
        canShot: [1, 1, 1],
      },
      cost: bot.cost,
      structures: [],
      custom: [],
      i: bot.chara,
    });
    const me = fakeStar();
    return {
      me,
      enemy: fakeStar(),
      get start() {
        return bot.game.start;
      },
      get delete_box() {
        return bot.game.delete_box;
      },
      setStruct: (
        _star: unknown,
        type: number,
        x?: number,
        extra?: Record<string, number>,
      ) => bot.createStruct(type, x, extra),
      gs: { set: () => {}, send: () => {} },
    };
  }

  // スキルのeffect弾 (構造物設置など) をbot側で実行する。
  // 通常の弾のmovefuncは純粋な座標計算なので t=0 で呼んでも無害。
  private runSkillEffects(
    skill: SkillDef,
    extra: Record<string, number>,
  ) {
    const game = this.fakeGame();
    for (const shotDef of skill.shots) {
      setTimeout(() => {
        if (this.closed || !this.active) return;
        const fakeShot = {
          isme: true,
          star: game.me,
          enemy: game.enemy,
          bx: this.position,
          by: this.y - 50,
          t: 0,
          parent: { game, extra, define: skill },
        };
        try {
          shotDef.func.call(fakeShot as any, 0, extra as any);
        } catch (_e) { /* effectでない弾の計算エラーは無視 */ }
        // へんしん等でskill_selectが変わったらbotの技として採用する
        const selected = game.me.skill_select as number[];
        if (selected.some((id, i) => id !== this.skillSelect[i])) {
          this.skillSelect = selected as [number, number, number];
          this.skills = this.skillSelect.map((id) => skillById(id));
          this.emit({ set: { skill_select: this.skillSelect } as any });
        }
      }, shotDef.delay || 0);
    }
  }

  private createStruct(
    type: number,
    x?: number,
    extra?: Record<string, number>,
  ) {
    if (this.closed || !this.active || this.game.start === 2) return;
    const id = this.structures.length;
    const struct: BotStruct = {
      id,
      type,
      define: structs[type],
      x: x ?? this.position,
      extra,
      alive: true,
      skillcount: 0,
    };
    this.structures[id] = struct;
    this.log?.structPlace(
      "bot", type, id, 700 - struct.x, this.screenY + 70,
    );
    const on = Date.now() + 200;
    this.emit({ struct: { type, x: struct.x, id, on, extra } });
    // プレイヤー画面に出現する時刻から定期発射を始める
    setTimeout(() => {
      if (!struct.alive || !struct.define.interval) return;
      let t = 0;
      const handler = struct.define.interval.handler;
      if (struct.define.chien0) {
        struct.chien0Timer = setTimeout(() => {
          if (struct.alive) handler.call(this.structThis(struct) as any, t++);
        }, 500);
      }
      struct.cancelInterval = every(struct.define.interval.ms, () => {
        handler.call(this.structThis(struct) as any, t);
        t++;
      });
    }, 200);
  }

  // 構造物定義のハンドラ (interval/onhit/onparentskill) 用のthis
  private structThis(struct: BotStruct) {
    const bot = this;
    return {
      define: struct.define,
      id: struct.id,
      get x() {
        return struct.x;
      },
      set x(v: number) {
        struct.x = v;
      },
      get y() {
        return bot.y - 70;
      },
      extra: struct.extra,
      isme: true,
      get alive() {
        return struct.alive;
      },
      get skillcount() {
        return struct.skillcount;
      },
      game: bot.fakeGame(),
      skill: (skillid: number, extra?: Record<string, number>) =>
        bot.structSkill(struct, skillid, extra),
      remove: () => bot.removeStruct(struct),
    };
  }

  private structSkill(
    struct: BotStruct,
    skillid: number,
    extra?: Record<string, number>,
  ) {
    if (!struct.alive || this.closed || !this.active) return;
    struct.skillcount++;
    this.log?.structSkill(
      "bot", struct.id, skillid,
      `count=${struct.skillcount} x=${Math.round(700 - struct.x)} ` +
        `y=${Math.round(this.screenY + 70)}`,
    );
    const fullExtra = {
      ...extra,
      count: struct.skillcount,
      y: this.y,
    };
    this.emit({
      skillstruct: {
        id: struct.id,
        skillid,
        on: Date.now() + 100,
        extra: fullExtra,
      },
    });
    // コピーした技が構造物スキルなら、そのeffectもbot側で実行する
    setTimeout(() => {
      if (this.closed || !this.active) return;
      this.runSkillEffects(skillById(skillid), fullExtra);
    }, 100);
  }

  private removeStruct(struct: BotStruct) {
    if (!struct.alive) return;
    struct.alive = false;
    struct.cancelInterval?.();
    if (struct.chien0Timer) clearTimeout(struct.chien0Timer);
    this.emit({ rmstruct: { id: struct.id } });
  }

  // プレイヤーの弾がbotの構造物に当たった判定 (所有者側の判定)
  private checkStructHits() {
    if (!this.structures.some((st) => st?.alive)) return;
    for (const skill of Object.values(this.game.me.skills)) {
      for (const shot of skill.shots) {
        if (!shot || shot.removed || shot.t === 0) continue;
        if (this.structHitShots.has(shot)) continue;
        // 画面座標 -> botフレーム
        const bx = 700 - shot.x;
        const by = 1000 - shot.y;
        for (const struct of this.structures) {
          if (!struct?.alive) continue;
          if (
            Math.abs(bx - struct.x) < 24 &&
            Math.abs(by - (this.y - 70)) < 24
          ) {
            this.structHitShots.add(shot);
            this.log?.structKill("bot", struct, shot);
            struct.define.onhit?.call(
              this.structThis(struct) as any,
              shot as any,
            );
            this.removeStruct(struct);
            break;
          }
        }
      }
    }
  }

  // プレイヤーの弾がbotに当たった判定。当たったらloseを送って止まる
  private checkHitByPlayer(): boolean {
    for (const skill of Object.values(this.game.me.skills)) {
      for (const shot of skill.shots) {
        if (!shot || shot.removed || shot.t === 0) continue;
        // 判定半径は enemy.ishit (15 + s*7/2 + 10) の近似
        if (
          Math.abs(shot.x - this.screenX) < 36 &&
          Math.abs(shot.y - this.screenY) < 36
        ) {
          this.dead = true;
          this.active = false;
          this.log?.kill("bot", shot);
          this.emit({ lose: true, finishSkill: skill.define.name });
          return true;
        }
      }
    }
    return false;
  }
}
