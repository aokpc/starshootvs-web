// deno-lint-ignore-file
/// <reference lib="dom"/>
import { PIXI } from "./pixi.ts";
import { p2m } from "./star_code.ts";
import type { boxRule, St, Star } from "./types.ts";
import { chara_list, load_skill, p_skill, skillById, skill_list } from "./skill.ts";
import { P } from "./P.ts";
import { Box } from "./Box.ts";
import { GameSocket } from "./GameSocket.ts";
import { BotSocket } from "./bot.ts";
import { Skill } from "./Shot.ts";
import { Structure } from "./structure.ts";
import { structs } from "./struct.ts";
import { createGameSocket, type TransportMode } from "./P2PSocket.ts";
import { tapEventEmitter } from "./tap.ts";
import {
  app,
  network_delay,
  parse,
  reparse,
  RGB_ENEMY,
  RGB_ME,
  setApp,
  setPbox,
  setPstar,
  setTextureSet,
} from "./state.ts";
import { every } from "./tick.ts";
import { UI_HTML } from "./ui.ts";
import {
  type Account,
  loadAccount,
  recordBattle,
  saveAccount,
} from "./account.ts";

const account: Account = loadAccount();

oncontextmenu = (e) => e.preventDefault();

const UI = UI_HTML;
const bgm = new Audio();
document.body.appendChild(bgm);
let bgm_home: string;
let bgm_battle: string;

let chara = 0;
const url = new URL(location.href);
let ver = 0;
let debug: Game;

export const box_rules: boxRule = [
  [
    [1, -1, 1.42, 0],
    [2, 1, 2, 10],
    [1, 1, 2, -10],
    [2, -1, 2, 20],
    [2, 1, 2, 10],
    [3, -1, 2, -20],
    [1, 1, 2, -10],
    [2, -1, 3, -5],
    [4, 1, 3, 2],
    [1, -1, 2, -3],
    [3, -1, 4, 0],
    [4, 1, 4, 10],
    [2, -1, 4, -15],
    [4, 1, 4, 10],
    [3, -1, 4, 13],
    [3, 1, 4, -10],
    [3, -1, 4, -15],
  ],
  [
    [2, -1, 1.6, 10],
    [2, 1, 2, -10],
    [1, -1, 2, 20],
    [2, 1, 2, 10],
    [1, -1, 1, -20],
    [3, 1, 2, -10],
    [2, -1, 3, -5],
    [3, 1, 3, 2],
    [1, -1, 2, -3],
    [3, -1, 1, 0],
    [3, 1, 4, 10],
    [2, -1, 4, -15],
    [3, 1, 4, 10],
    [1, -1, 4, 13],
    [3, 1, 4, -10],
    [3, -1, 4, -15],
  ],
  [
    [2, -1, 1.6, 10],
    [1, 1, 2, -10],
    [1, -1, 2, 20],
    [2, 1, 2, 10],
    [1, -1, 1, -20],
    [3, -1, 2, -10],
    [2, -1, 3, -5],
    [3, 1, 3, 2],
    [2, -1, 2, -3],
    [3, -1, 1, 0],
    [3, 1, 4, 10],
    [4, -1, 4, -15],
    [3, 1, 4, 10],
    [1, -1, 4, 13],
    [3, 1, 4, -10],
    [3, -1, 4, -15],
  ],
  [
    [2, -1, 1.6, 10],
    [1, 1, 2, -10],
    [1, -1, 2, 20],
    [2, 1, 2, 10],
    [1, -1, 1, -20],
    [3, -1, 2, -10],
    [2, -1, 3, -5],
    [3, 1, 3, 2],
    [2, -1, 2, -3],
    [3, -1, 1, 0],
    [3, 1, 4, 10],
    [2, -1, 4, -15],
    [4, 1, 4, 10],
    [1, -1, 4, 13],
    [3, 1, 4, -10],
    [3, -1, 4, -15],
  ],
  [
    [1, -1, 2, -20],
    [1, -1, 1.6, -10],
    [1, 1, 1.5, -5],
    [2, 1, 3, 2],
    [1, -1, 2, -3],
    [3, -1, 4, 0],
    [1, 1, 4, 10],
    [3, -1, 4, -15],
    [2, 1, 4, 10],
    [3, -1, 4, 13],
    [3, 1, 4, -10],
    [3, -1, 4, -15],
    [3, 1, 4, 10],
    [1, -1, 4, 13],
    [3, 1, 4, -10],
    [3, -1, 4, -15],
  ],
];

let speed = 7;
let cost_speed = 0.5;
let skill_delay = 400;

const Dapp = new PIXI.Application();
addEventListener("click", () => {
  bgm.play();
}, { once: true });
// mobile.html のボタン操作を postMessage で受け取り、キー入力として扱う
addEventListener("message", (e) => {
  if (e.origin !== location.origin) return;
  if (e.data?.type !== "starshoot-key" || typeof e.data.key !== "string") {
    return;
  }
  dispatchEvent(
    new KeyboardEvent("keydown", {
      key: e.data.key,
      bubbles: true,
      cancelable: true,
    }),
  );
});
async function updateStatus() {
  const st = document.getElementById("st");
  if (!st) return;
  const online = await fetch(`${transportConfig().apiBase}/online`).then((res) =>
    res.text()
  );
  // 待機中 = 相手を待っている部屋(open)の数。1部屋に1人。
  const rooms: Record<string, string> = await fetch(
    `${transportConfig().apiBase}/rooms`,
  ).then((res) => res.json());
  const waiting = Object.values(rooms).filter((s) => s === "open").length;
  st.innerText = `${online}オンライン ${waiting}にんがたいきちゅう`;
}

(async () => {
  await Dapp.init({ background: "#000000" });
  ver = parseInt(await fetch("/ver").then((res) => res.text()));
  document.getElementById("ver")!.innerText = `ver.${new Date(ver).toLocaleTimeString()
    } (${ver})`;
  await updateStatus();
})();

every(5 * 1000, updateStatus);

async function checkVer() {
  const res = await fetch("/ver");
  const i = await res.text();
  if (ver !== parseInt(i)) {
    alert("バージョンが更新されました。再読み込みします");
    location.reload();
  }
}

setTimeout(select, 100);

function sleep(t: number) {
  return new Promise((resolve, reject) => {
    setTimeout(resolve, t);
  });
}

/*
function select() {
    const stars = ["starfish", "rabbit", "octopus", "ghost", "mole", "whale", "frog", "slug", "sheep", "squid", "leo", "sagittarius", "pisces", "libra", "cl", "c", "m", "cr", "g", "ph", "ch", "sc", "kk", "b", "v", "ca", "aq", "pe","kuro"]
    stars.forEach((e, i) => {
        if (i > 13 && (!(globalThis as any).kakin)) {
            return
        }
        document.getElementById("select")!.innerHTML += `<button type="button" onclick="skillSelect(${i})" class="chara-btn"><img src="/img/${e}1.png" alt="" class="chara-img"></button>`
    })
}
*/
function select() {
  setupAccountDrawer();
  const menuBtn = document.getElementById("menu-btn");
  if (menuBtn) menuBtn.style.display = "";
  const stars = [
    "starfish",
    "rabbit",
    "octopus",
    "ghost",
    "mole",
    "whale",
    "frog",
    "slug",
    "sheep",
    "squid",
    "leo",
    "sagittarius",
    "pisces",
    "libra",
    "cl",
    "c",
    "m",
    "cr",
    "g",
    "ph",
    "ch",
    "sc",
    "kk",
    "b",
    "v",
    "ca",
    "aq",
    "pe",
  ];
  stars.forEach((e, i) => {
    if (i > 13 && (!(globalThis as any).kakin)) {
      return;
    }
    document.getElementById("select")!.innerHTML +=
      `<button type="button" onclick="skillSelect(${i})" class="chara-btn"><img src="/img/${e}1.png" alt="" class="chara-img"></button>`;
  });
}

// 戦績・名前・エモート・カスタムコードは右上の3本線ボタンから
// 右にスライドインするドロワーに収納する。
function setupAccountDrawer() {
  const summary = document.getElementById("account-summary");
  if (summary) {
    summary.innerText = `${account.wins}勝 ${account.losses}敗`;
    return;
  }
  const style = document.createElement("style");
  style.textContent = `
    #menu-btn { position: fixed; top: 8px; right: 8px; z-index: 10001;
      background-color: #000; color: #ffda60; border: 2px solid #ffda60;
      font-size: 28px; line-height: 1; padding: 6px 12px; cursor: pointer; }
    #drawer { position: fixed; top: 0; right: 0; z-index: 10000;
      width: min(340px, 85vw); height: 100vh; box-sizing: border-box;
      background-color: #111; border-left: 2px solid #ffda60;
      padding: 64px 16px 16px; transform: translateX(100%);
      transition: transform 0.25s ease; overflow-y: auto; }
    #drawer.open { transform: translateX(0); }
    #drawer .input, #drawer .run { font-size: 22px; }
    #drawer label { display: block; margin-top: 16px; font-size: 18px; }
    #drawer label, #drawer p { font-family: "FZ", sans-serif; }
    #drawer .input, #drawer .drawer-help {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
    #drawer .drawer-help { font-size: 14px; margin: 6px 0 0; color: #ccc; }
  `;
  document.head.appendChild(style);
  const btn = document.createElement("button");
  btn.id = "menu-btn";
  btn.type = "button";
  btn.innerText = "☰";
  btn.setAttribute("aria-label", "詳細");
  const drawer = document.createElement("div");
  drawer.id = "drawer";
  drawer.innerHTML =
    `<p id="account-summary" class="account-summary">` +
    `${account.wins}勝 ${account.losses}敗</p>` +
    '<p class="drawer-link">' +
    '<a href="/battlelog.html" class="gold-link">バトルきろく</a></p>' +
    '<label>なまえ<input class="input" id="name" placeholder="なまえ" type="text"></label>' +
    '<label>エモート<input class="input" id="emoji" placeholder="エモート(4つを+区切り)" type="text"></label>' +
    '<p class="drawer-help">絵文字4つを+区切りで入力。対戦中にキー4・5・6・7で左から順に表示され、相手にも見えます（2秒間）。</p>' +
    '<label>カスタムコード <a href="/custom.html" target="_blank" class="gold-link">描く</a>' +
    '<input class="input" id="custom" placeholder="カスタムせいじん(<Skin1>+<Skin2>)" type="text"></label>' +
    '<p class="drawer-help">「描く」で開くcustom.htmlで16×16の絵を2枚描き、それぞれのコードを+で連結して貼ります（2枚がアニメーションします）。</p>' +
    ((window as any).kakin
      ? '<button type="button" onclick="preview()" class="run mt16">カスタムせいじんのプレビュー</button>'
      : "");
  document.body.append(btn, drawer);
  btn.onclick = () => drawer.classList.toggle("open");
  document.addEventListener("click", (e) => {
    if (
      drawer.classList.contains("open") &&
      !drawer.contains(e.target as Node) && e.target !== btn
    ) {
      drawer.classList.remove("open");
    }
  });
  const name = document.getElementById("name") as HTMLInputElement;
  const emoji = document.getElementById("emoji") as HTMLInputElement;
  const custom = document.getElementById("custom") as HTMLInputElement;
  name.value = account.name;
  emoji.value = account.emotes.join("+");
  custom.value = account.customCode;
  const save = () => {
    account.name = name.value;
    const emotes = emoji.value.split("+").filter((e) => e);
    if (emotes.length) account.emotes = emotes;
    account.customCode = custom.value;
    saveAccount(account);
  };
  [name, emoji, custom].forEach((el) => el.addEventListener("change", save));
}

function setupRunArea() {
  setupAccountDrawer();
  document.getElementById("run")!.innerHTML =
    '<input class="input mt10" id="id" placeholder="ルーム ID" type="text">' +
    '<button type="button" onclick="run()" class="run mt10">▶︎あそぶ</button>' +
    '<button type="button" onclick="runBot()" class="run mt10">🤖botとあそぶ</button>';
  const id = document.getElementById("id") as HTMLInputElement;
  id.value = url.searchParams.get("code") || account.roomCode;
  id.addEventListener("change", () => {
    account.roomCode = id.value;
    saveAccount(account);
  });
}

export function skillSelect(i: number) {
  if ((globalThis as any).dev) {
    for (
      let i = 1;
      i < document.getElementById("select")!.childNodes.length;
      i++
    ) {
      (document.getElementById("select")!.childNodes[i] as HTMLElement)
        .style.backgroundColor = "#000";
    }
    (document.getElementById("select")!.childNodes[i + 1] as HTMLElement)
      .style.backgroundColor = "#29B6F6";

    document.getElementById("skill-select0")!.innerHTML = "";
    skill_list.forEach((skill) => {
      document.getElementById("skill-select0")!.innerHTML +=
        `<option value="${skill.id}">${skill.id} ${skill.name} [${skill.X ? "X" : skill.cost
        }] ${"P".repeat(skill.p)}</option>`;
    });

    document.getElementById("skill-select1")!.innerHTML = "";
    skill_list.forEach((skill) => {
      document.getElementById("skill-select1")!.innerHTML +=
        `<option value="${skill.id}">${skill.id} ${skill.name} [${skill.X ? "X" : skill.cost
        }] ${"P".repeat(skill.p)}</option>`;
    });

    document.getElementById("skill-select2")!.innerHTML = "";
    skill_list.forEach((skill) => {
      document.getElementById("skill-select2")!.innerHTML +=
        `<option value="${skill.id}">${skill.id} ${skill.name} [${skill.X ? "X" : skill.cost
        }] ${"P".repeat(skill.p)}</option>`;
    });

    setupRunArea();
    return;
  }
  chara = i;
  const skills = chara_list[i];
  if (!skills.skill1.length) {
    skills.skill1 = chara_list[0].skill1;
  }
  if (!skills.skill2.length) {
    skills.skill2 = chara_list[0].skill2;
  }
  if (!skills.skill3.length) {
    skills.skill3 = chara_list[0].skill3;
  }
  for (
    let i = 1;
    i < document.getElementById("select")!.childNodes.length;
    i++
  ) {
    (document.getElementById("select")!.childNodes[i] as HTMLElement).style
      .backgroundColor = "#000";
  }
  (document.getElementById("select")!.childNodes[i + 1] as HTMLElement).style
    .backgroundColor = "#29B6F6";

  document.getElementById("skill-select0")!.innerHTML = "";
  skills.skill1.forEach((e) => {
    const skill = skillById(e);
    document.getElementById("skill-select0")!.innerHTML +=
      `<option value="${e}">${skill.name} [${skill.X ? "X" : skill.cost}] ${"P".repeat(skill.p)
      }</option>`;
  });

  document.getElementById("skill-select1")!.innerHTML = "";
  skills.skill2.forEach((e) => {
    const skill = skillById(e);
    document.getElementById("skill-select1")!.innerHTML +=
      `<option value="${e}">${skill.name} [${skill.X ? "X" : skill.cost}] ${"P".repeat(skill.p)
      }</option>`;
  });

  document.getElementById("skill-select2")!.innerHTML = "";
  skills.skill3.forEach((e) => {
    const skill = skillById(e);
    document.getElementById("skill-select2")!.innerHTML +=
      `<option value="${e}">${skill.name} [${skill.X ? "X" : skill.cost}] ${"P".repeat(skill.p)
      }</option>`;
  });

  setupRunArea();
  // このキャラで前回選んだスキルを復元し、変更を履歴に保存する
  const saved = account.charaSkills[i];
  [0, 1, 2].forEach((n) => {
    const select = document.getElementById(
      `skill-select${n}`,
    ) as HTMLSelectElement;
    if (saved && [...select.options].some((o) => Number(o.value) === saved[n])) {
      select.value = String(saved[n]);
    }
    select.onchange = () => {
      account.charaSkills[i] = [0, 1, 2].map((m) =>
        Number(
          (document.getElementById(`skill-select${m}`) as HTMLSelectElement)
            .value,
        )
      ) as [number, number, number];
      saveAccount(account);
    };
  });

  document.getElementById("desc")!.innerHTML = `<h1 class="center">${skills.name}</h1><h3 class="desc-text">${skills.desc}</h3>`;
}
function restart() {
  checkVer();
  bgm.src = bgm_home;
  bgm.currentTime = 0;
  bgm.play();
  document.getElementById("base")!.innerHTML =
    `<h1 class="center"><img src="/img/shiny_logo.gif" alt="" class="logo">
        </h1>
        <h1 class="heading">
            キャラをせんたく
        </h1>
        <div id="select">
        </div>
        <div id="desc"></div>
        <h1 class="heading">
            スキルをせんたく
        </h1>
        <div id="skill-select">
            <select id="skill-select0"></select><select id="skill-select1"></select><select id="skill-select2"></select>
        </div>
        <div id="run"></div>
        <div id="preview"></div>
        <p id="st"></p>
        <p id="ver">ver.${new Date(ver).toLocaleTimeString()} (${ver})</p>`;
  select();
}
// 輸送方式とwsサーバーの指定。優先順位: URLパラメータ > window設定 > 既定。
//   ?transport=ws            対戦データをwsサーバー中継にする (既定 webrtc)
//   ?transport=bot           クライアント内のbotと対戦する
//   ?ws=wss://example.com/ws 外部wsサーバーのエンドポイント (部屋コードは ?code で付く)
//   ?api=https://example.com /rooms /online の取得先 (省略時はws指定から導出)
//   window.ST_TRANSPORT / ST_WS_URL / ST_API_URL でも同じ指定ができる
function transportConfig(): {
  mode: TransportMode | "bot";
  wsBase?: string;
  apiBase: string;
} {
  const params = new URLSearchParams(location.search);
  const mode = params.get("transport") ||
    (globalThis as any).ST_TRANSPORT || "webrtc";
  const wsBase = params.get("ws") || (globalThis as any).ST_WS_URL ||
    undefined;
  let apiBase = params.get("api") || (globalThis as any).ST_API_URL || "";
  if (!apiBase && wsBase) {
    // wss://example.com/ws -> https://example.com
    apiBase = wsBase.replace(/^ws/, "http").replace(/\/ws$/, "");
  }
  return {
    mode: mode === "ws" ? "ws" : mode === "bot" ? "bot" : "webrtc",
    wsBase,
    apiBase: apiBase.replace(/\/$/, ""),
  };
}

export function runBot() {
  return run(true);
}

export async function run(bot = false) {
  await checkVer();
  let code = "s" + (document.getElementById("id") as HTMLInputElement).value;
  const rooms = bot ? {} : await fetch(`${transportConfig().apiBase}/rooms`)
    .then((res) => res.json())
    .catch(() => ({}));
  if (rooms[code] === "start") {
    alert("重複したコードです!");
    return;
  }
  if (code === "s") {
    for (const k in rooms) {
      if (Object.hasOwnProperty.call(rooms, k)) {
        const e = rooms[k];
        if (e === "open" && k.substring(0, 1) === "o") {
          code = k;
          break;
        }
      }
    }
  }
  if (code === "s") {
    code = "o" + Math.floor(Math.random() * 0xffffff).toString(16);
  }
  const skill = [0, 1, 2].map((n) =>
    Number(
      (document.getElementById(`skill-select${n}`) as HTMLInputElement)
        .value,
    )
  ) as [number, number, number];
  // アカウントに保存 (名前・部屋コード・エモート・カスタム・スキル履歴)
  account.name =
    (document.getElementById("name") as HTMLInputElement | null)?.value ??
      account.name;
  account.roomCode =
    (document.getElementById("id") as HTMLInputElement).value;
  const emojiInput = document.getElementById("emoji") as HTMLInputElement | null;
  if (emojiInput?.value) {
    account.emotes = emojiInput.value.split(/[+,]/).filter((e) => e);
  }
  const customInput = document.getElementById("custom") as HTMLInputElement | null;
  if (customInput) account.customCode = customInput.value;
  account.charaSkills[chara] = skill;
  saveAccount(account);
  start(chara, skill, code, bot);
}
export async function preview() {
  document.getElementById("drawer")?.classList.remove("open");
  document.getElementById("preview")!.innerHTML = "";
  const custom = document.getElementById("custom")
    ? (document.getElementById("custom") as HTMLInputElement).value.split(
      "+",
    )
    : [];
  if (custom.length !== 2) return;
  const img = [await pwToImgURL(custom[0]), await pwToImgURL(custom[1])];
  const el = new Image();
  el.setAttribute("style", "width:40vw;height:40vw;border:solid;");
  el.src = img[0];
  document.getElementById("preview")!.appendChild(el);
  const el2 = new Image();
  el2.setAttribute("style", "width:40vw;height:40vw;border:solid;");
  el2.src = img[1];
  document.getElementById("preview")!.appendChild(el2);
}
async function start(
  i: number,
  skill: [number, number, number],
  code: string,
  bot = false,
) {
  const custom = document.getElementById("custom")
    ? (document.getElementById("custom") as HTMLInputElement).value.split(
      "+",
    )
    : [];
  const emojis = account.emotes.map((e) =>
    (e.length === 2 || e.length === 1) ? e : "ｱﾎ"
  );
  const base = document.getElementById("base")!;
  base.innerHTML = UI;
  // 対戦中は☰ボタンを隠す
  const menuBtn = document.getElementById("menu-btn");
  if (menuBtn) menuBtn.style.display = "none";
  document.getElementById("drawer")?.classList.remove("open");
  setApp(new PIXI.Application());
  await app.init({
    background: "#000000",
    resizeTo: document.getElementById("shoot")!,
  });

  debug = new Game(
    i,
    skill,
    code,
    custom,
    emojis.length === 4 ? emojis : ["⭐️", "💦", "💢", "❤️"],
    bot,
  );
  (globalThis as any).debugGame = debug;
}

// エモートはキャラに追従するPixiテキスト
function makeEmojiText(): PIXI.Text {
  const text = new PIXI.Text({
    text: "",
    style: { fontSize: 48, fill: 0xffffff },
  });
  text.anchor.set(0.5);
  return text;
}

export class Game {
  start: number;
  socket_side: number;
  gs: GameSocket;
  codeHash: number = 0;
  me: Star;
  enemy: Star;
  stars: string[];
  statusTxt: HTMLElement;
  base: HTMLElement;
  on_box: Box[];
  on_p: P[];
  box_rules: boxRule;
  delete_box: boolean = false;
  // 勝敗が決まったら "WIN!" / "Lose..."。切断メッセージで上書きしない
  result?: string;
  enemyName = "";
  battleStartAt = 0;
  // bot対戦は対戦記録 (勝敗数・バトルきろく) に残さない
  botBattle = false;
  private recorded = false;
  _update?: () => void;
  _shrink?: () => void;
  mouse: { x: number } = { x: 0 };
  forrowMouse: boolean = false;
  skillcount: { 1: number; 2: number; 0: number } = { 1: 0, 2: 0, 0: 0 };
  constructor(
    i = 0,
    skill: [number, number, number] = [0, 0, 0],
    code = "play",
    custom: string[] | [] = [],
    public emojis: string[] = ["⭐️", "💦", "💢", "❤️"],
    bot = false,
  ) {
    document.getElementById("base")!.style.backgroundColor = "#003";
    document.getElementById("shoot")!.appendChild(app.canvas);
    this.start = 0;
    this.socket_side = 0;
    this.gs = new GameSocket(
      this,
    );
    const { mode, wsBase } = transportConfig();
    this.botBattle = bot || mode === "bot";
    const connect = (
      ps: Parameters<GameSocket["init"]>[0],
      box: number,
    ) => {
      this.codeHash = box;
      ps.addEventListener("close", () => {
        if (this.result) {
          // 勝敗確定後の切断は結果表示を維持する
          this.status(this.result);
          if (this.start != 2) this.stop();
        } else if (this.start != 2) {
          this.stop();
          this.status("かいせんがせつだんされました");
        }
      });
      this.gs.init(ps, box);
    };
    if (bot || mode === "bot") {
      // クライアント内のbotをGameSocketに入れる
      const botChara = new URLSearchParams(location.search).get("botchara");
      connect(
        new BotSocket(this, {
          chara: botChara === null ? undefined : Number(botChara),
        }),
        Math.floor(Math.random() * 5),
      );
    } else createGameSocket(
      `${wsBase || `${location.protocol.replace("http", "ws")}${location.host}/ws`}?${code}`,
      mode,
    ).then(([ps, box]) => connect(ps, box)).catch((e) => {
      this.start = 2;
      this.delete_box = true;
      this.status(
        e && e.message === "room-full"
          ? "そのコードのへやはいっぱいです"
          : "あいてがたいしゅつしました",
      );
      this.showRestart();
    });
    this.me = {
      w: 100,
      h: 100,
      cost: 0,
      cost_gage: document.getElementById("mcost")!,
      cost_txt: document.getElementById("mcostxt")!,
      emoji: makeEmojiText(),
      hit: () => { },
      ishit: (x, y, r = 35) => {
        return ((x <= (this.me.st.position) &&
          x > (this.me.st.position - r)) ||
          (x > (this.me.st.position) &&
            x < (this.me.st.position + r))) &&
          ((y < (this.me.st.y) && y > (this.me.st.y - r)) ||
            (y > (this.me.st.y) && y < (this.me.st.y + r)));
      },
      st: {
        position: 350,
        y: 860,
        d: 0,
        speed,
        alive: true,
        canShot: [1, 1, 1],
        p: 0,
        cost_speed: 0,
      },
      structures: [],
      i,
      skill_gage: [
        document.getElementById("skill-m1")!,
        document.getElementById("skill-m2")!,
        document.getElementById("skill-m3")!,
      ],
      skill_gage_cost: [
        document.getElementById("skill-cost-m1")!,
        document.getElementById("skill-cost-m2")!,
        document.getElementById("skill-cost-m3")!,
      ],
      custom: custom,
      skill: [],
      skill_select: skill,
      canShot(i) {
        if (i === 0) {
          return !!(this.st.canShot[i] &&
            (this.cost >= this.skill[i].cost * 100));
        } else if (i === 1) {
          return !!(this.st.canShot[i] &&
            (this.cost >= this.skill[i].cost * 100) &&
            (this.st.p >= this.skill[i].p));
        } else if (i === 2) {
          return !!(this.st.canShot[i] &&
            (this.cost >= this.skill[i].cost * 100) &&
            (this.st.p >=
              (this.skill[1].p + this.skill[i].p)));
        }
        return false;
      },
      skills: {},
    };
    load_skill(this.me);
    this.enemy = {
      w: 100,
      h: 100,
      cost: 0,
      cost_gage: document.getElementById("ecost")!,
      cost_txt: document.getElementById("ecostxt")!,
      emoji: makeEmojiText(),
      hit: () => { },
      ishit: (x, y, r = 35) => {
        r += 10;
        let nx = 700 - this.enemy.st.position;
        let ny = 1000 - this.enemy.st.y;
        return ((x < nx && x > (nx - r)) || (x > nx && x < (nx + r))) &&
          ((y < ny && y > (ny - r)) || (y > ny && y < (ny + r)));
      },
      st: {
        position: 350,
        y: 900,
        d: 0,
        speed,
        alive: true,
        canShot: [1, 1, 1],
        p: 0,
        cost_speed: 0,
      },
      structures: [],
      i: 0,
      skill_gage: [
        document.getElementById("skill-e1")!,
        document.getElementById("skill-e2")!,
        document.getElementById("skill-e3")!,
      ],
      skill_gage_cost: [
        document.getElementById("skill-cost-e1")!,
        document.getElementById("skill-cost-e2")!,
        document.getElementById("skill-cost-e3")!,
      ],
      skill: [],
      custom: [],
      canShot(i) {
        if (i === 0) {
          return !!(this.st.canShot[i] &&
            (this.cost >= this.skill[i].cost * 100));
        } else if (i === 1) {
          return !!(this.st.canShot[i] &&
            (this.cost >= this.skill[i].cost * 100) &&
            (this.st.p >= this.skill[i].p));
        } else if (i === 2) {
          return !!(this.st.canShot[i] &&
            (this.cost >= this.skill[i].cost * 100) &&
            (this.st.p >=
              (this.skill[1].p + this.skill[i].p)));
        }
        return false;
      },
      skills: {},
      skill_select: skill,
    };
    this.stars = [
      "starfish",
      "rabbit",
      "octopus",
      "ghost",
      "mole",
      "whale",
      "frog",
      "slug",
      "sheep",
      "squid",
      "leo",
      "sagittarius",
      "pisces",
      "libra",
      "cl",
      "c",
      "m",
      "cr",
      "g",
      "ph",
      "ch",
      "sc",
      "kk",
      "b",
      "v",
      "ca",
      "aq",
      "pe",
      "q",
      "0",
    ];
    this.chara(i, custom);
    this.statusTxt = document.getElementById("status")!;
    this.status(
      bot || mode === "bot"
        ? "BOTとたいせんします"
        : `コード ${code.substring(1)} であいてをさがしています...`,
    );
    this.cost(this.me);
    this.base = document.getElementById("base")!;
    this.on_box = [];
    this.on_p = [];
    this.box_rules = box_rules;
    this.load_box(0);
    //[val,d,time,y]
    tapEventEmitter.block = true;
  }
  status(txt = "", useRaw = false) {
    if (useRaw) {
      this.statusTxt.innerHTML = txt;
    } else {
      this.statusTxt.innerText = txt;
    }
  }
  async init() {
    this.battleStartAt = Date.now();
    this.showVs();
    this.delete_box = true;
    this.skillcount = { 0: 0, 1: 0, 2: 0 };

    this.on_box.forEach((e) => {
      e.remove();
    });
    this.on_p.forEach((e) => {
      e.remove();
    });
    this.on_box = [];
    this.on_p = [];
    p_skill(this.me);
    this.update();
    this.status();
    setTimeout(async () => {
      this.delete_box = false;
      this.cost(this.enemy);
      this.me.st.position = 350;
      this.me.st.p = 0;
      this.me.cost = 0;
      this.start = 1;
      this.load_box(this.codeHash);
      await this.chara_enemy();
      p_skill(this.enemy);
      bgm.src = bgm_battle;
      bgm.currentTime = 0;
      bgm.play();
    }, 1000);
    setTimeout(() => {
      this._shrink = every(1000, () => {
        if (this.me.st.y > 550) this.me.st.y -= 2;
      });
    }, 60000);
  }
  async load_box(n: number) {
    const box_rules = this.box_rules[n % 5];
    for (let i = 0; i < box_rules.length; i++) {
      const e = box_rules[i];
      for (let i = 0; i < 6; i++) {
        await sleep(e[2] * 500);
        if (this.delete_box) {
          return;
        }
      }
      if (this.socket_side) {
        this.on_box.push(
          new Box(
            e[0],
            e[1] * -1,
            500 - (e[3] * 2),
            this,
          ),
        );
      } else {
        this.on_box.push(
          new Box(
            e[0],
            e[1],
            e[3] * 2 + 500,
            this,
          ),
        );
      }
    }
  }
  cost(star: Star) {
    star.cost = 0;
    star.st.cost_speed = cost_speed;
    star._cost?.();
    star._cost = every(10, () => {
      if (star.cost > 1000) {
        star.cost = 1000;
        return;
      }
      if (1) {
        star.cost += star.st.cost_speed;
      }
      star.cost_gage.style.width = star.cost / 10 + "vw";
      star.cost_txt.innerText = Math.floor(star.cost / 100) + "";
    });
  }
  checkSt(oldst: St): (keyof St)[] {
    const keys: (keyof St)[] = [];
    for (const key in this.me.st) {
      if (Object.prototype.hasOwnProperty.call(this.me.st, key)) {
        if ((this.me.st as any)[key] !== (oldst as any)[key]) {
          keys.push(key as any);
        }
      }
    }
    return keys;
  }
  update() {
    let change = { ...this.me.st };
    this._update?.();
    this._update = every(100, () => {
      const diff = this.checkSt(change);
      if (diff.length && !(diff.length === 1 && diff[0] === "position")) {
        this.gs.st([...diff, "position", "d"]);
        change = { ...this.me.st };
      }
    });
    this.gs.set(["cost", "custom", "i", "skill_select"]);
    this.gs.st([
      "alive",
      "canShot",
      "cost_speed",
      "d",
      "p",
      "position",
      "speed",
      "y",
    ]); //effectでいじるのに使いたい
  }
  async chara(i = 0, custom: string[] = []) {
    this.me.i = i;
    this.me.custom = custom;
    app.canvas.onmousemove = (e) => {
      this.mouse = {
        x: reparse(
          (app.canvas.width - document.body.clientWidth) / 2 +
          e.clientX,
        ),
      };
      this.forrowMouse = true;
    };
    const textures = [
      await PIXI.Assets.load(`/img2/${this.stars[i]}2.png`),
      await PIXI.Assets.load(`/img2/${this.stars[i]}1.png`),
    ];
    this.me.textures = textures;
    if (custom.length == 2) {
      textures[0] = pwToStar(
        custom[0],
        0xffffff,
        app,
      );
      textures[1] = pwToStar(
        custom[1],
        0xffffff,
        app,
      );
    }
    textures[0].baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST;
    textures[1].baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST;
    // Create a new Sprite from an image path.
    const Star = new PIXI.Sprite(textures[1]);
    Star.tint = RGB_ME;
    this.me.star = Star;
    // Add to stage.
    app.stage.addChild(Star);
    app.stage.addChild(this.me.emoji);
    let move = 0;
    this.me._anime?.();
    this.me._anime = every(1000, () => {
      this.me.star!.texture = textures[move];
      move = Number(!move);
    });
    this.me._move?.();
    this.me._move = every(10, () => {
      if (this.me.canShot(0)) {
        this.me.skill_gage[0].style.backgroundColor = "#29B6F6";
      } else {
        this.me.skill_gage[0].style.backgroundColor = "#999";
      }
      if (this.me.canShot(1)) {
        this.me.skill_gage[1].style.backgroundColor = "#29B6F6";
      } else {
        this.me.skill_gage[1].style.backgroundColor = "#999";
      }
      if (this.me.canShot(2)) {
        this.me.skill_gage[2].style.backgroundColor = "#29B6F6";
      } else {
        this.me.skill_gage[2].style.backgroundColor = "#999";
      }
      if (
        this.me.st.position + ((this.me.st.d / 10) * this.me.st.speed) >
        50 &&
        this.me.st.position + ((this.me.st.d / 10) * this.me.st.speed) <
        650
      ) {
        this.me.st.position += (this.me.st.d / 10) * this.me.st.speed;
      }
      if (this.forrowMouse) {
        const dir = this.me.mesmerized ? -1 : 1;
        if (
          Math.floor(this.mouse.x) > Math.floor(this.me.st.position)
        ) {
          this.me.st.d = dir;
        } else if (
          Math.floor(this.mouse.x) < Math.floor(this.me.st.position)
        ) {
          this.me.st.d = -dir;
        } else {
          this.me.st.d = 0;
        }
      }
    });
    tapEventEmitter.on("move", (i) => {
      switch (i) {
        case 0:
          this.me.st.d = this.me.mesmerized ? 1 : -1;
          this.forrowMouse = false;
          break;
        case 1:
          this.me.st.d = this.me.mesmerized ? -1 : 1;
          this.forrowMouse = false;
          break;
        case 2:
          this.me.st.d = 0;
          this.forrowMouse = false;
          break;
        case 3:
          break;
      }
    });
    tapEventEmitter.on("skill", (i) => this.skillBegin(this.me, i));

    function mesmerized(star: Star) {
      return star.mesmerized ? -1 : 1;
    }
    onkeydown = (e) => {
      switch (e.key) {
        case "ArrowLeft":
        case "a":
          this.me.st.d = -1 * mesmerized(this.me);
          this.forrowMouse = false;
          e.preventDefault();
          break;
        case "ArrowRight":
        case "d":
          this.me.st.d = 1 * mesmerized(this.me);
          this.forrowMouse = false;
          e.preventDefault();
          break;
        case "ArrowDown":
        case "s":
          this.me.st.d = 0;
          this.forrowMouse = false;
          e.preventDefault();
          break;
        case "1":
          this.skillBegin(this.me, 0);
          break;
        case "2":
          this.skillBegin(this.me, 1);
          break;
        case "3":
          this.skillBegin(this.me, 2);
          break;
        case "4":
          this.emojiBegin(this.me, this.emojis[0]);
          break;
        case "5":
          this.emojiBegin(this.me, this.emojis[1]);
          break;
        case "6":
          this.emojiBegin(this.me, this.emojis[2]);
          break;
        case "7":
          this.emojiBegin(this.me, this.emojis[3]);
          break;
        default:
          break;
      }
    };
    Star.anchor.set(0.5);
    Star.width = parse(100);
    Star.height = parse(100);

    Star.x = app.screen.width / 2;
    app.ticker.add((time) => {
      Star.width = parse(this.me.w);
      Star.height = parse(this.me.h);
      Star.x = parse(this.me.st.position);
      Star.y = parse(this.me.st.y);
      this.me.emoji.x = Star.x;
      this.me.emoji.y = parse(this.me.st.y - 80);
      this.me.emoji.scale.set(parse(64 * 0.7) / 48);
    });
    this.me.hit = (s, by) => {
      if (s == 1 && this.start == 1 && by && by.enemy == this.me) {
        const finishSkill = by.parent.define.name;
        (this as any).botLogRecorder?.kill("player", by);
        this.finish("Lose...", finishSkill);
        this.gs.lose(finishSkill);
        this.stop();
        this.me._anime?.();
        this.me._move?.();
        Star.rotation = Math.PI / 2;
      } else if (
        s == 1 && this.start == 1 && by && by.star == this.me &&
        by.parent.define.catchable
      ) {
        if (this.me.cost + 100 >= 1000) {
          this.me.cost = 1000;
          this.gs.set(["cost"]);
        } else {
          this.me.cost += 100;
          this.gs.set(["cost"]);
        }
      } else if (s == 2) {
        this.me.st.p += 1;
        this.me.st.speed += 0.3; //p取得加速
        p_skill(this.me);
      }
    };
  }

  emojiuse = true;
  emojiBegin(
    star: Star,
    emoji: string
  ) {
    emoji = [...emoji].slice(0, 2).join("");
    if (star == this.me && this.start) {
      if (!this.emojiuse) return;
      this.emojiuse = false;
      this.me.emoji.text = emoji;
      setTimeout(() => {
        this.me.emoji.text = "";
        this.emojiuse = true;
      }, 2000);
      this.gs.send({
        emoji
      });
    } else if (star == this.enemy) {
      this.enemy.emoji.text = emoji;
      setTimeout(() => {
        this.enemy.emoji.text = "";
      }, 2000);
    }
  }

  skillBegin(
    star: Star,
    n: number,
    on?: number,
    extra: Record<string, number> = {},
  ) {
    if (star == this.me && star.canShot(n)) {
      this.skillcount[n as (0 | 1 | 2)]++;
      on = Date.now() + network_delay;
      let cost = 0;
      if (star.skill[n].X) {
        cost = Math.floor(star.cost / 100);
        star.cost -= cost * 100;
      } else {
        star.cost -= star.skill[n].cost * 100;
      }
      star.st.canShot[n] = 0;
      setTimeout(() => {
        star.st.canShot[n] = 1;
      }, skill_delay);
      setTimeout(() => {
        star.skills[on!] = new Skill(
          star,
          RGB_ME,
          star.skill[n],
          on!,
          this,
          {
            ...extra,
            cost,
            count: this.skillcount[n as (0 | 1 | 2)],
            y: star.st.y,
          },
        );
        star.structures.forEach((e) => e?.onParentSkill(star.skills[on!]));
      }, network_delay);
      if (this.start) {
        this.gs.send({
          skillBegin: {
            target: n,
            extra: {
              ...extra,
              cost,
              count: this.skillcount[n as (0 | 1 | 2)],
              y: star.st.y,
            },
            on,
          },
          set: { cost: this.me.cost },
        });
      }
      let wait = 0;
      star.skill[n].shots.forEach((e) => {
        if ((e.delay || 0) > wait) {
          wait = e.delay || 0;
        }
      });
      if (wait) {
        this.me.st.cost_speed = 0;
        this.me.w = 110;
        this.me.h = 110;
        setTimeout(() => {
          this.me.st.cost_speed = cost_speed;
          this.me.w = 100;
          this.me.h = 100;
        }, wait + network_delay);
      }
    } else if (star == this.enemy && on) {
      const late = (on - Date.now()) > 0 ? (on - Date.now()) : 0;
      setTimeout(() => {
        star.skills[on!] = new Skill(
          star,
          RGB_ENEMY,
          star.skill[n],
          on!,
          this,
          extra,
        );
      }, late);
      let wait = 0;
      star.skill[n].shots.forEach((e) => {
        if ((e.delay || 0) > wait) {
          wait = e.delay || 0;
        }
      });
      if (wait) {
        this.enemy.st.cost_speed = 0;
        this.enemy.w = 110;
        this.enemy.h = 110;
        setTimeout(() => {
          this.enemy.st.cost_speed = cost_speed;
          this.enemy.w = 100;
          this.enemy.h = 100;
        }, wait + late);
      }
    }
  }
  structSkillBegin(
    from: Structure,
    n: number,
    on?: number,
    extra: Record<string, number> = {},
  ) {
    if (from.isme) {
      from.skillcount++;
      on = Date.now() + network_delay;
      setTimeout(() => {
        from.parent.skills[on!] = new Skill(
          from.parent,
          RGB_ME,
          skillById(n),
          on!,
          this,
          {
            ...extra,
            count: from.skillcount,
            y: from.parent.st.y,
          },
          [from.x, from.y],
        );
      }, network_delay);
      if (this.start) {
        this.gs.send({
          skillstruct: {
            skillid: n,
            extra: {
              ...extra,
              count: from.skillcount,
              y: from.parent.st.y,
            },
            on,
            id: from.id,
          },
          set: { cost: this.me.cost },
        });
      }
    } else if (from.parent === this.enemy && on) {
      const late = (on - Date.now()) > 0 ? (on - Date.now()) : 0;
      setTimeout(() => {
        from.parent.skills[on!] = new Skill(
          from.parent,
          RGB_ENEMY,
          skillById(n),
          on!,
          this,
          extra,
          [from.x, from.y],
        );
      }, late);
    }
  }
  setStruct(
    star: Star,
    type: number,
    x?: number,
    extra?: Record<string, number>,
    id?: number,
    on?: number,
  ) {
    if (this.start === 2) return; // 終了後の孵化タイマー等で湧かせない
    if (star == this.me) {
      x ??= star.st.position;
      on = Date.now() + 200;
      id = star.structures.length;
      if (this.start) {
        this.gs.send({
          struct: {
            type,
            x,
            id,
            on,
            extra,
          },
        });
      }
      // 相手画面と同じ時刻(on)に出現させる
      const structId = id;
      const structX = x;
      star.structures[structId] = undefined as any;
      setTimeout(() => {
        star.structures[structId] = new Structure(
          structs[type],
          structId,
          this.me,
          this.enemy,
          this,
          structX,
          extra,
        );
      }, on - Date.now());
    } else if (on && x) {
      const late = (on - Date.now()) > 0 ? (on - Date.now()) : 0;
      setTimeout(() => {
        this.enemy.structures[id!] = new Structure(
          structs[type],
          id!,
          this.enemy,
          this.me,
          this,
          x!,
          extra,
        );
      }, late);
    }
  }
  async chara_enemy() {
    const textures: PIXI.Texture[] = [];
    if (this.enemy.custom.length == 2) {
      textures[0] = pwToStar(
        this.enemy.custom[0],
        0xffffff,
        app,
      );
      textures[1] = pwToStar(
        this.enemy.custom[1],
        0xffffff,
        app,
      );
    } else {
      textures[0] = await PIXI.Assets.load(
        `/img2/${this.stars[this.enemy.i]}2.png`,
      );
      textures[1] = await PIXI.Assets.load(
        `/img2/${this.stars[this.enemy.i]}1.png`,
      );
    }
    textures[0].baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST;
    textures[1].baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST;
    // Create a new Sprite from an image path.
    const Star = new PIXI.Sprite(textures[1]);
    Star.tint = RGB_ENEMY;
    this.enemy.star = Star;
    // Add to stage.
    app.stage.addChild(Star);
    app.stage.addChild(this.enemy.emoji);
    let move = 0;
    this.enemy._anime?.();
    this.enemy._anime = every(1000, () => {
      this.enemy.star!.texture = textures[move];
      move = Number(!move);
    });
    this.enemy._move?.();
    this.enemy._move = every(10, () => {
      if (
        this.enemy.st.position +
        ((this.enemy.st.d / 10) * this.enemy.st.speed) >
        50 &&
        this.enemy.st.position +
        ((this.enemy.st.d / 10) * this.enemy.st.speed) < 650 //行けるx範囲
      ) {
        this.enemy.st.position += (this.enemy.st.d) *
          this.enemy.st.speed / 10;
      }
      if (this.enemy.canShot(0)) {
        this.enemy.skill_gage[0].style.backgroundColor = "#EF5350";
      } else {
        this.enemy.skill_gage[0].style.backgroundColor = "#999";
      }
      if (this.enemy.canShot(1)) {
        this.enemy.skill_gage[1].style.backgroundColor = "#EF5350";
      } else {
        this.enemy.skill_gage[1].style.backgroundColor = "#999";
      }
      if (this.enemy.canShot(2)) {
        this.enemy.skill_gage[2].style.backgroundColor = "#EF5350";
      } else {
        this.enemy.skill_gage[2].style.backgroundColor = "#999";
      }
    });
    // Center the sprite's anchor point.
    Star.anchor.set(0.5);
    Star.width = parse(100);
    Star.height = parse(100);
    Star.rotation = Math.PI;
    Star.x = app.screen.width / 2;
    // Add an animation loop callback to the application's ticker.
    app.ticker.add((time) => {
      Star.width = parse(this.enemy.w);
      Star.height = parse(this.enemy.h);
      Star.x = parse(700 - this.enemy.st.position);
      Star.y = parse(1000 - this.enemy.st.y);
      this.enemy.emoji.x = Star.x;
      this.enemy.emoji.y = parse(1000 - this.enemy.st.y + 80);
      this.enemy.emoji.scale.set(parse(64 * 0.7) / 48);
    });
  }
  showRestart() {
    if (document.getElementById("restart-btn")) return;
    const btn = document.createElement("button");
    btn.id = "restart-btn";
    btn.type = "button";
    btn.className = "run";
    btn.innerText = "▶︎さいせん（キャラせんたくへ）";
    btn.onclick = () => restart();
    this.base.appendChild(btn);
  }
  finish(result: string, finishSkill?: string) {
    if (this.result) return;
    this.result = result;
    this.status(result);
    if (!this.recorded && this.battleStartAt && !this.botBattle) {
      this.recorded = true;
      recordBattle(account, {
        date: Date.now(),
        result: result === "WIN!" ? "win" : "lose",
        myName: account.name || "プレイヤー1",
        enemyName: this.enemyName || "プレイヤー2",
        myChara: this.me.i,
        enemyChara: this.enemy.i,
        // きろく用は1枚目のみ保存
        myCustom: this.me.custom.length === 2 ? this.me.custom[0] : undefined,
        enemyCustom:
          this.enemy.custom.length === 2 ? this.enemy.custom[0] : undefined,
        finishSkill,
        durationSec: Math.round((Date.now() - this.battleStartAt) / 1000),
      });
    }
  }
  myName() {
    return account.name || "プレイヤー1";
  }
  showVs() {
    const vs = document.getElementById("vs");
    if (!vs) return;
    document.getElementById("vs-me")!.innerText = account.name ||
      "プレイヤー1";
    document.getElementById("vs-enemy")!.innerText = this.enemyName ||
      "プレイヤー2";
    vs.style.display = "block";
    setTimeout(() => {
      vs.style.display = "none";
    }, 2500);
  }
  stop(i = 0) {
    try {
      const socket = this.gs._socket;
      if (this.result) {
        // lose通知が相手に届く前に回線を切らない
        setTimeout(() => socket.close(), 500);
      } else {
        socket.close();
      }
    } catch { }
    this.start = 2;
    this.delete_box = true;
    try {
      this.on_box.forEach((e) => {
        e.remove();
      });
      this.on_p.forEach((e) => {
        e.remove();
      });
    } catch {
    }
    this.on_box = [];
    this.on_p = [];
    onkeydown = null;
    this._update?.();
    this._shrink?.();
    for (const star of [this.me, this.enemy]) {
      star._move?.();
      star._cost?.();
      star._anime?.();
      star.structures.forEach((e) => e?.remove());
      Object.values(star.skills).forEach((e) => e.remove());
    }
    bgm.pause();
    setTimeout(() => {
      for (
        let i = document.getElementsByClassName("g").length - 1;
        i > 0;
        i--
      ) {
        const element = document.getElementsByClassName("g")[i];
        this.base.removeChild(element);
      }
      this.base.removeChild(document.getElementById("shoot")!);
      this.base.removeChild(document.getElementById("mcost")!);
      this.base.removeChild(document.getElementById("ecost")!);
      this.base.removeChild(document.getElementById("mcostxt")!);
      this.base.removeChild(document.getElementById("ecostxt")!);
      this.base.style.backgroundColor = "#000";
      postMessage("end");
      this.showRestart();
      tapEventEmitter.block = false;
      tapEventEmitter.clear();
    }, 3000);
  }
  get a() {
    this.me.cost = 1000;
    return 0;
  }
}

function pwToStar(pw: string, color: number, app = Dapp) {
  const map = p2m(pw);
  const Star = new PIXI.Graphics();
  const X = 100;
  map.forEach((e, j) => {
    e.forEach((f, i) => {
      if (f === 1) {
        Star.beginFill(color);
        Star.drawRect(
          i * X,
          j * X,
          X,
          X,
        );
        Star.endFill();
      } else {
        Star.beginFill(color);
        Star.drawRect(
          i * X,
          j * X,
          X,
          0,
        );
        Star.drawRect(
          i * X,
          (j + 1) * X,
          X,
          0,
        );
        Star.endFill();
      }
    });
  });
  return app.renderer.generateTexture(Star);
}
async function pwToImgURL(pw: string) {
  const texture = pwToStar(pw, 0xffda60);
  const sprite = new PIXI.Sprite(texture);
  const blob = await new Promise<string>((resolve, reject) => {
    (Dapp.renderer.extract.canvas(sprite).toBlob as any)(
      function (b: null | Blob) {
        b ? resolve(URL.createObjectURL(b)) : reject();
      },
      "image/png",
    );
  });
  return blob;
}

(async () => {
  const pstar = await PIXI.Assets.load(`/img/p.png`);
  setPstar(pstar);
  pstar.baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST;
  setPbox([
    await PIXI.Assets.load(`/img/1b.png`),
    await PIXI.Assets.load(`/img/2b.png`),
    await PIXI.Assets.load(`/img/3b.png`),
    await PIXI.Assets.load(`/img/4b.png`),
  ]);
  setTextureSet({
      P: pstar,
      BOX: await PIXI.Assets.load(`/img/2048.png`),
      Star: await PIXI.Assets.load(`/img2/starfish1.png`),
      Fe: await PIXI.Assets.load(`/img/Fe.png`),
      Bomb: await PIXI.Assets.load(`/img/bomb.png`),
      kayaku: await PIXI.Assets.load(`/img/kayaku.png`),
      Monomane: await PIXI.Assets.load(`/img/monomane.png`),
      henka1: await PIXI.Assets.load(`/img/henka1.png`),
      henka2: await PIXI.Assets.load(`/img/henka2.png`),
      henka3: await PIXI.Assets.load(`/img/henka3.png`),
      henka4: await PIXI.Assets.load(`/img/henka4.png`),
      henka5: await PIXI.Assets.load(`/img/henka5.png`),
      henka6: await PIXI.Assets.load(`/img/henka6.png`),
      kakasi: await PIXI.Assets.load(`/img2/kk2.png`),
      senaka: await PIXI.Assets.load(`/img/senaka.png`),
      capy: await PIXI.Assets.load(`/img2/c2.png`),
      huryo: await PIXI.Assets.load(`/img/cps.png`),
      bomb2: await PIXI.Assets.load(`/img/bomb2.png`),
      scape: await PIXI.Assets.load(`/img2/ca1.png`),
      dark: await PIXI.Assets.load(`/img2/bf1.png`),
      egg1: await PIXI.Assets.load(`/img/egg.png`),
      egg2: await PIXI.Assets.load(`/img/egg2.png`),
      ghbomb: await PIXI.Assets.load(`/img/ghbomb.png`),
      rabboy: await PIXI.Assets.load(`/img2/rabbit1.png`),
      ghoboy: await PIXI.Assets.load(`/img2/ghost1.png`),
      molboy: await PIXI.Assets.load(`/img2/mole1.png`),
      whabody: await PIXI.Assets.load(`/img2/whale1.png`),
      slubody: await PIXI.Assets.load(`/img2/slug1.png`),
      leobody: await PIXI.Assets.load(`/img2/leo1.png`),
      phabody: await PIXI.Assets.load(`/img2/ph1.png`),
      babysheep: await PIXI.Assets.load(`/img2/sheep1.png`),
  });
  bgm_battle = URL.createObjectURL(
    await (await fetch("./8bit_mission.m4a")).blob(),
  );
  bgm_home = URL.createObjectURL(await (await fetch("./home.m4a")).blob());
  bgm.src = bgm_home;
})();

// index.html の onclick から呼べるように公開する (type="module" 化のため)
Object.assign(globalThis, { skillSelect, run, runBot, preview });
