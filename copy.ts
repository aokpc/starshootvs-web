// デプロイ用エントリ: バンドル生成なしで main.ts のサーバーだけを起動する。
// res/game.js は事前に生成済みのものを使う。
Deno.env.set("ST_NO_BUNDLE", "1");
await import("./main.ts");
