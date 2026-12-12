// クライアント内で動作するbot。GameTransport を実装し、
// GameSocket にそのまま入れる (gs.init(new BotSocket(game), box))。
// プレイヤー側からは通常の対戦相手と同じイベントが届く。
//
// ロジック:
// - 相手の弾が当たる軌道なら避ける (最優先)
// - 箱を攻撃してPを出す (Pが足りない間は箱優先)
// - 自分側に落ちてくるPを回収する
// - Pが揃ったら相手に合わせて3技を打つ
//
// 人間プレイヤーのクライアントが担う判定のうち、bot側の分はここで行う:
// - botの弾が箱に当たった -> boxHit (+ shotDel) を送る
// - botがPを取った -> st(p) + boxHit type1 を送る
// - プレイヤーの弾がbotに当たった -> lose を送る
// 座標はbot自身のフレーム (position/y) で持ち、画面座標とは
// 点対称 (700-x, 1000-y) で変換する。

import type { Game } from "./game.ts";
import type { GameTransport } from "./P2PSocket.ts";
import { chara_list, skillById } from "./skill.ts";
import { box_speeds } from "./state.ts";
import { every } from "./tick.ts";
import type { GameEvent } from "./types.ts";

export interface BotOptions {
  chara?: number;
  skillSelect?: [number, number, number];
  name?: string;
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
    if (data.lose) {
      this.active = false;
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
        this.battleStartAt = Date.now();
        this.active = true;
        this.emitSt(true);
      }, Math.max(0, begin - Date.now()));
    }
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    this.active = false;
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
    this.emit({
      skillBegin: {
        target: n,
        on: Date.now() + 100,
        extra: { cost: extraCost, count: this.skillcount[n], y: this.y },
      },
      set: { cost: this.cost },
    });
  }

  private tick() {
    if (!this.active || this.dead || this.game.start !== 1) return;
    // コスト回復と60秒後の前進 (プレイヤー側と同じ)
    this.cost = Math.min(1000, this.cost + COST_SPEED * 2.5);
    if (Date.now() - this.battleStartAt > 60000 && this.y > 550) {
      this.y = Math.max(550, this.y - 0.05);
    }

    if (this.checkHitByPlayer()) return;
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
    const now = Date.now();
    let threat: { predX: number; time: number } | undefined;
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
        if (Math.abs(predX - this.screenX) > 55 * 1.5) continue;
        if (!threat || time < threat.time) threat = { predX, time };
      }
    }
    if (!threat) return undefined;
    // 弾の反対側へ逃げる (画面左へ逃げる = positionを増やす)
    const away = threat.predX > this.screenX ? 170 * 1.5 : -170 * 1.5;
    let position = this.position + away;
    if (position < 60 || position > 640) position = this.position - away;
    return Math.max(60, Math.min(640, position));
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
    // 技3: 速い直進弾。合ったときに撃つ
    if (this.canFire(2) && alignedPlayer < 35) return this.fire(2);
    // 技2: 相手方向へ。Pが揃うまでは箱攻撃にコストを回す
    if (
      this.canFire(1) && alignedPlayer < 70 &&
      this.p >= this.skills[1].p + this.skills[2].p
    ) {
      return this.fire(1);
    }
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
        this.emit({
          boxHit: { type: 1, id: this.game.on_box.indexOf(p.parent) },
        });
        if (!p.removed) p.remove();
        this.emitSt(true);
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
          this.emit({ lose: true, finishSkill: skill.define.name });
          return true;
        }
      }
    }
    return false;
  }
}
