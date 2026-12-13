# [スターシュートVS](https://flowgdd.com/star/index.php?lang=ja)

本リポジトリは、スターシュートVSの有志コミュニティによる2次創作です。
公式とは関係ありません。
リンクから本編をインストールして開発者を支援してください。

権利者の方で削除を要請される場合は、issueを開いてご連絡ください。

## Star shoot

Deno + PixiJS 製のオンライン対戦ゲーム。サーバーはマッチングと
WebRTCシグナリングだけを担い、対戦データは DataChannel で P2P 直送する。
両クライアントが同じシミュレーションを鏡像座標で回し、イベントだけ同期する。

## 起動

```sh
deno task run   # http://localhost:4301/
```

起動時に `js/game.ts` をバンドルして `res/game.js` を生成する。
デプロイ時は生成済み `res/game.js` を使い、`copy.ts`（バンドルなし、
ポート8000、`ST_PORT` で変更可）をエントリにする。

## 構成

- `main.ts` — サーバー（静的配信、`/ws` ペアリング、`/rooms` `/online` `/ver`）
- `js/game.ts` — 画面遷移と対戦本体（`Game` クラス）
- `js/skill.ts` — スキル265種とキャラ28体の定義。スキルは `id` で参照する
- `js/Shot.ts` / `Box.ts` / `P.ts` / `structure.ts` — 弾・ボックス・P・設置物
- `js/P2PSocket.ts` — WebRTC接続、連番・再送、時計オフセット推定
- `js/GameSocket.ts` — 対戦イベントの送受信（時刻は相手の時計に変換して送る）
- `js/bot.ts` — クライアント内bot。`GameTransport` を実装し GameSocket に入れる。
  箱攻撃・P回収・3技での攻撃を行う。キャラ選択後の「🤖botとあそぶ」か
  `?transport=bot` で対戦できる
- `js/state.ts` — 共有状態（循環import回避）、`js/tick.ts` — 共通スケジューラ
- `res/` — HTML、画像、BGM、同梱PixiJS、生成済み `game.js`

## メモ

- `/premium` は課金フラグ付き画面。URLを知れば入れるのは仕様。
- NAT越えは公開STUNを使う。TURNサーバーがある場合は
  `window.ST_ICE_SERVERS` に `RTCIceServer[]` を設定すると上書きできる。
- 対戦データの輸送方式は選べる。既定はWebRTC（DataChannel開通後に
  シグナリング用wsは閉じる）。`?transport=ws` でwsサーバー中継になる。
  wsサーバーは `?ws=wss://example.com/ws` で外部アドレスを指定できる。
  `/rooms` `/online` の取得先は `?api=https://example.com` で指定でき、
  省略時はws指定から導出される
  （`window.ST_TRANSPORT` / `ST_WS_URL` / `ST_API_URL` でも可）。
- `/dev` `/devtool` `/tsc` は接続元がローカルのときだけ有効
  （`dev.html` / `devtool.html` への直接アクセスも同じ規制）。
  環境変数 `ST_NO_DEV=1` でこれらを完全に消せる
  （ローカルからでも404。Render用Dockerfileでは設定済み）。
- 部屋は2人まで。片方が切断すると部屋は削除され、相手に通知される。

## テスト

```sh
deno task test
deno task check
```

## Deno Deploy

エントリポイントは `copy.ts`（バンドル生成なし、`res/game.js` は生成済みを使う）、
runtime mode は dynamic。待ち受けポートは `PORT` 環境変数に従う。

```sh
deno deploy create --org <org> --app starshootvs --source local \
  --runtime-mode dynamic --entrypoint copy.ts
deno task deploy   # 以後の更新 (deno deploy --prod)
```

部屋の状態はプロセス内メモリにあるため、2人が別インスタンスに
振り分けられるとペアリングできない。リージョンは単一に寄せるのが無難。
公開URLに `?transport=ws` を付けるとws中継モードで対戦できる。

## Render

`render.yaml`（Blueprint）+ `Dockerfile` でデプロイできる。
Renderダッシュボードで New > Blueprint からこのリポジトリを選ぶだけ。
無料枠は15分無通信でスリープし、復帰に約1分。リージョンは
singapore（日本から最も近い）。公開URLに `?transport=ws` を付けると
ws中継モードで対戦できる。
