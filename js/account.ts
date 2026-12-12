// localStorageに保存するアカウント情報と対戦記録。
export interface BattleLog {
  date: number;
  result: "win" | "lose";
  myName: string;
  enemyName: string;
  myChara: number;
  enemyChara: number;
  // カスタムせいじんのコード (Skin1+Skin2)。使っていなければ無し
  myCustom?: string;
  enemyCustom?: string;
  // 決まり手: 倒されたshotの親スキルの名前
  finishSkill?: string;
  durationSec: number;
}

export interface Account {
  name: string;
  wins: number;
  losses: number;
  // キャラindex -> [スキル1, スキル2, スキル3] の選択履歴
  charaSkills: Record<string, [number, number, number]>;
  emotes: string[];
  customCode: string;
  roomCode: string;
  log: BattleLog[];
}

export const ACCOUNT_KEY = "starshoot-account-v1";
const LOG_MAX = 100;

export function defaultAccount(): Account {
  return {
    name: "",
    wins: 0,
    losses: 0,
    charaSkills: {},
    emotes: ["⭐️", "💦", "💢", "❤️"],
    customCode: "",
    roomCode: "",
    log: [],
  };
}

type StorageLike = Pick<Storage, "getItem" | "setItem">;

function storage(): StorageLike | undefined {
  try {
    return globalThis.localStorage;
  } catch (_e) {
    return undefined;
  }
}

export function loadAccount(store: StorageLike | undefined = storage()): Account {
  const account = defaultAccount();
  try {
    const raw = store?.getItem(ACCOUNT_KEY);
    if (!raw) return account;
    const parsed = JSON.parse(raw);
    return {
      ...account,
      ...parsed,
      charaSkills: parsed.charaSkills ?? {},
      emotes: Array.isArray(parsed.emotes) && parsed.emotes.length
        ? parsed.emotes
        : account.emotes,
      log: Array.isArray(parsed.log) ? parsed.log : [],
    };
  } catch (_e) {
    return account;
  }
}

export function saveAccount(
  account: Account,
  store: StorageLike | undefined = storage(),
) {
  try {
    store?.setItem(ACCOUNT_KEY, JSON.stringify(account));
  } catch (_e) { /* 保存できなくてもゲームは続ける */ }
}

export function recordBattle(
  account: Account,
  log: BattleLog,
  store: StorageLike | undefined = storage(),
) {
  if (log.result === "win") account.wins++;
  else account.losses++;
  account.log.unshift(log);
  account.log = account.log.slice(0, LOG_MAX);
  saveAccount(account, store);
}
