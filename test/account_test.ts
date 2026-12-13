import {
  defaultAccount,
  loadAccount,
  recordBattle,
  saveAccount,
} from "../js/account.ts";

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

function fakeStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
  };
}

Deno.test("account round-trips through storage", () => {
  const store = fakeStorage();
  const account = defaultAccount();
  account.name = "テスト";
  account.roomCode = "room1";
  account.charaSkills[2] = [1, 5, 7];
  saveAccount(account, store);
  const loaded = loadAccount(store);
  assert(loaded.name === "テスト", "name");
  assert(loaded.roomCode === "room1", "roomCode");
  assert(loaded.charaSkills[2][1] === 5, "charaSkills");
});

Deno.test("recordBattle counts wins/losses and logs finish skill", () => {
  const store = fakeStorage();
  const account = defaultAccount();
  recordBattle(account, {
    date: 1,
    result: "lose",
    myName: "a",
    enemyName: "b",
    myChara: 0,
    enemyChara: 1,
    finishSkill: "しょぼショット",
    durationSec: 42,
  }, store);
  recordBattle(account, {
    date: 2,
    result: "win",
    myName: "a",
    enemyName: "b",
    myChara: 0,
    enemyChara: 1,
    finishSkill: "トリプルスター",
    durationSec: 60,
  }, store);
  assert(account.wins === 1 && account.losses === 1, "counts");
  assert(account.log[0].finishSkill === "トリプルスター", "newest first");
  assert(loadAccount(store).log.length === 2, "persisted");
});
