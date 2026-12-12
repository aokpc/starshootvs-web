import { bundle } from "https://deno.land/x/emit@0.40.0/mod.ts";
type ModeSocket = {
  socket: WebSocket;
  g_mode: number;
};
type GameSocket = {
  0?: ModeSocket;
  1?: ModeSocket;
  status: string;
};

let ver = Date.now();
const PATH = import.meta.dirname ? import.meta.dirname + "/" : "./";
const WS_pair: Record<string, GameSocket> = {};
const onlines: Record<string, number> = {};
const NO_BUNDLE = Deno.env.get("ST_NO_BUNDLE") === "1";
// ST_NO_DEV=1 でIP規制ページ(/dev, /devtool, /tsc)を完全に消す。
// ローカルからのアクセスでも存在しない(404)扱いになる。
const NO_DEV = Deno.env.get("ST_NO_DEV") === "1";

function isLocal(conn: Deno.ServeHandlerInfo<Deno.NetAddr>): boolean {
  const host = conn.remoteAddr.hostname;
  return host === "127.0.0.1" || host === "::1" || host === "localhost";
}

// IP規制ページが見えるか。ST_NO_DEV=1 なら誰にも見えない。
function devVisible(conn: Deno.ServeHandlerInfo<Deno.NetAddr>): boolean {
  return !NO_DEV && isLocal(conn);
}

function respond(
  request: Request,
  body: BodyInit,
  contentType: string,
  cacheControl?: string,
): Response {
  const headers: Record<string, string> = { "content-type": contentType };
  if (cacheControl) headers["Cache-Control"] = cacheControl;
  const compressible = /^(text\/|application\/(javascript|json))/.test(
    contentType,
  );
  if (
    compressible &&
    (request.headers.get("accept-encoding") || "").includes("gzip")
  ) {
    headers["Content-Encoding"] = "gzip";
    headers["Vary"] = "Accept-Encoding";
    const stream = new Response(body).body!.pipeThrough(
      new CompressionStream("gzip"),
    );
    return new Response(stream, { headers });
  }
  return new Response(body, { headers });
}

export async function handler(
  request: Request,
  conn: Deno.ServeHandlerInfo<Deno.NetAddr>,
) {
  const url = new URL(request.url);

  switch (url.pathname.split("/")[1]) {
    case "":
      return respond(
        request,
        await Deno.readTextFile(PATH + "res/index.html"),
        "text/html",
        "no-cache",
      );
    case "mobile":
      return respond(
        request,
        await Deno.readTextFile(PATH + "res/mobile.html"),
        "text/html",
        "no-cache",
      );
    case "premium":
      return respond(
        request,
        (await Deno.readTextFile(PATH + "res/index.html")).replace(
          '<script src="./pixi.js">',
          '<script>window.kakin=1;</script><script src="./pixi.js">',
        ),
        "text/html",
        "no-cache",
      );
    case "dev":
      if (!devVisible(conn)) {
        break;
      }
      return respond(
        request,
        await Deno.readTextFile(PATH + "res/dev.html"),
        "text/html",
        "no-cache",
      );
    case "devtool":
      if (!devVisible(conn)) {
        break;
      }
      return respond(
        request,
        await Deno.readTextFile(PATH + "res/devtool.html"),
        "text/html",
        "no-cache",
      );
    case "ws":
      return ws(request, url);
    case "tsc":
      if (!devVisible(conn)) {
        break;
      }
      return tsc();
    case "ver":
      return new Response(ver + "", {
        headers: { "access-control-allow-origin": "*" },
      });
    // deno-lint-ignore no-case-declarations
    case "rooms":
      const a: Record<string, string> = {};
      for (const k in WS_pair) {
        const e = WS_pair[k];
        a[k] = e.status;
      }
      return new Response(JSON.stringify(a), {
        headers: {
          "content-type": "application/json",
          "access-control-allow-origin": "*",
        },
      });
    case "online":
      onlines[conn.remoteAddr.hostname] = Date.now();
      for (const k in onlines) {
        if (onlines[k] < Date.now() - 1000 * 60 * 1.5) {
          delete onlines[k];
        }
      }
      return new Response(Object.keys(onlines).length + "", {
        headers: { "access-control-allow-origin": "*" },
      });
    default:
      break;
  }
  try {
    const pathname = decodeURIComponent(url.pathname);
    if (pathname.includes("..") || pathname.includes("\\")) {
      throw new Error("bad path");
    }
    // dev.html/devtool.html の直接アクセスもIP規制の対象にする
    // (/dev 経由でなくても静的配信で素通りできてしまうため)
    const normalized = "/" +
      pathname.split("/").filter((s) => s !== "" && s !== ".").join("/");
    if (
      (normalized === "/dev.html" || normalized === "/devtool.html") &&
      !devVisible(conn)
    ) {
      throw new Error("not found");
    }
    let mimeType = "text/html";
    let cache = "no-cache";
    switch (url.pathname.split(".")[url.pathname.split(".").length - 1]) {
      case "html":
        mimeType = "text/html";
        break;
      case "js":
        mimeType = "application/javascript";
        break;
      case "svg":
        mimeType = "image/svg+xml";
        cache = "max-age=604800";
        break;
      case "png":
        cache = "max-age=604800";
        mimeType = "image/png";
        break;
      case "gif":
        cache = "max-age=604800";
        mimeType = "image/gif";
        break;
      case "css":
        mimeType = "text/css";
        break;
      case "m4a":
        cache = "max-age=604800";
        mimeType = "audio/mp4";
        break;
      case "otf":
        cache = "max-age=604800";
        mimeType = "font/otf";
        break;
      case "ico":
        cache = "max-age=604800";
        mimeType = "image/x-icon";
        break;
      default:
        break;
    }
    return respond(
      request,
      await Deno.readFile(PATH + "res" + pathname),
      mimeType,
      cache,
    );
  } catch (_e) {
    _e;
  }
  return new Response("⭐︎Not Found⭐︎", {
    headers: {
      "content-type": "text/html;charset=utf-8;",
      "deno-status": "error",
    },
    status: 404,
  });
}

function ws(request: Request, url: URL) {
  const upgradeHeader = request.headers.get("Upgrade");
  if (!upgradeHeader || upgradeHeader !== "websocket") {
    return (new Response("Expected Upgrade: websocket", { status: 426 }));
  }
  const { socket, response } = Deno.upgradeWebSocket(request);
  const key = url.search.substring(1);
  console.log("WS [open] :", key);

  const existing = WS_pair[key];
  if (
    existing && existing[0] && existing[0].socket.readyState === 1 &&
    existing[1] && existing[1].socket.readyState === 1
  ) {
    // 満室: 3人目で既存のペアを上書きしない
    socket.onopen = () => {
      try {
        socket.send(JSON.stringify({ type: "room-full" }));
      } catch (_e) { /* ignore */ }
      socket.close(1008, "room full");
    };
    return response;
  }

  const msocket: ModeSocket = { socket, g_mode: 0 };

  msocket.socket.onmessage = (event) => {
    const pair = WS_pair[key];
    if (!pair) return;
    try {
      pair[msocket.g_mode ? 0 : 1]?.socket?.send(event.data);
    } catch (_e) {
      // 相手が既に切れている場合は切断処理(onclose)に任せる
    }
  };
  socket.onclose = () => {
    console.log("WS [close]:", key);
    const pair = WS_pair[key];
    if (!pair) return;
    // 自分が登録されているペアだけを片付ける
    if (pair[0] !== msocket && pair[1] !== msocket) return;
    delete WS_pair[key];
    const peer = pair[msocket.g_mode ? 0 : 1];
    if (peer && peer.socket.readyState === 1) {
      try {
        peer.socket.send(JSON.stringify({ type: "peer-left" }));
      } catch (_e) { /* ignore */ }
      peer.socket.close(1000, "peer left");
    }
  };

  if (
    existing && existing[0] && existing[0].socket.readyState === 1
  ) {
    msocket.g_mode = 1;
    existing[1] = msocket;
    socket.onopen = () => {
      const box = Math.floor(Math.random() * 5);
      console.log("WS [start]:", key, box);
      existing.status = "start";
      existing[0]?.socket.send(JSON.stringify({ side: 0, box }));
      socket.send(JSON.stringify({ side: 1, box }));
    };
  } else {
    const g: GameSocket = { status: "open" };
    WS_pair[key] = g;
    msocket.g_mode = 0;
    g[0] = msocket;
    socket.onopen = () => {
    };
  }

  return response;
}

async function tsc() {
  const pixiPath = PATH + "js/pixi.ts";
  const original = await Deno.readTextFile(pixiPath);
  try {
    await Deno.writeTextFile(pixiPath, "export const PIXI = (globalThis as any).PIXI");
    const { code } = await bundle(PATH + "js/game.ts");
    // game.js は type="module" で読むので、バンドル結果をそのまま書く
    await Deno.writeTextFile(PATH + "res/game.js", code);
    ver = Date.now();
  } finally {
    await Deno.writeTextFile(pixiPath, original);
  }
  return new Response();
}

if (!NO_BUNDLE) {
  await tsc();
}

// Deno Deploy等では PORT 環境変数で待ち受けポートが渡される
const port = Number(
  Deno.env.get("ST_PORT") || Deno.env.get("PORT") || (NO_BUNDLE ? 8000 : 4301),
);
Deno.serve({ port, hostname: "0.0.0.0" }, handler);
