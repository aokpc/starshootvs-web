// 対戦データの輸送層。2方式から選べる。
// - "webrtc": wsサーバーはマッチング+シグナリングのみ。DataChannel開通後はwsを閉じる
// - "ws":     同じwsサーバー経由で対戦データを中継する
// どちらも同じ GameTransport インターフェースで、
// message イベントの data に payload がそのまま入る。

declare class TypedEventTarget<EventMap extends Record<string, any>>
  extends EventTarget {
  addEventListener<Type extends keyof EventMap>(
    type: Type,
    listener: (this: this, evt: EventMap[Type]) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;
  addEventListener(
    ...args: Parameters<EventTarget["addEventListener"]>
  ): void;
  removeEventListener<Type extends keyof EventMap>(
    type: Type,
    listener: (this: this, evt: EventMap[Type]) => void,
    options?: boolean | EventListenerOptions,
  ): void;
  removeEventListener(
    ...args: Parameters<EventTarget["removeEventListener"]>
  ): void;
}

export interface GameTransportEventMap {
  connect: Event;
  message: MessageEvent<any>;
  close: Event;
}

export type TransportMode = "webrtc" | "ws";

export interface GameTransport
  extends TypedEventTarget<GameTransportEventMap> {
  // side 0 (先に入った側) が true。開始時刻の送信など主導権の判定に使う
  isOfferer: boolean;
  // 自分の時刻を相手の時計での時刻に変換する
  toPeerTime(t: number): number;
  send(data: any): void;
  close(): void;
}

// STUNでNAT越えを試みる。TURNサーバーがある環境では
// window.ST_ICE_SERVERS に RTCIceServer[] を設定すると上書きできる。
function iceServers(): RTCIceServer[] {
  const custom = (globalThis as any).ST_ICE_SERVERS;
  if (Array.isArray(custom) && custom.length) return custom;
  return [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun.cloudflare.com:3478" },
  ];
}

// 接続直後のpingで相手との時計オフセットを推定する。
// 送信関数と受信メッセージの振り分けは輸送方式ごとに渡す。
class ClockSync {
  offset = 0;
  private samples: { rtt: number; offset: number }[] = [];

  constructor(private sendRaw: (msg: any) => void) {}

  start() {
    let count = 0;
    const ping = () => {
      if (count >= 5) return;
      count++;
      try {
        this.sendRaw({ __clock: Date.now() });
      } catch (_e) {
        return;
      }
      setTimeout(ping, 200);
    };
    ping();
  }

  // 時計同期メッセージなら処理して true
  handle(message: any): boolean {
    if (message.__clock !== undefined) {
      this.sendRaw({ __clockReply: [message.__clock, Date.now()] });
      return true;
    }
    if (message.__clockReply !== undefined) {
      const [t0, peerNow] = message.__clockReply;
      const now = Date.now();
      this.samples.push({ rtt: now - t0, offset: peerNow - (t0 + now) / 2 });
      // RTT最小のサンプルが最も正確
      const best = this.samples.reduce((a, b) => (a.rtt <= b.rtt ? a : b));
      this.offset = Math.round(best.offset);
      return true;
    }
    return false;
  }
}

abstract class BaseTransport
  extends (EventTarget as typeof TypedEventTarget<GameTransportEventMap>)
  implements GameTransport {
  isOfferer: boolean;
  protected clock: ClockSync;
  protected closed = false;

  constructor(isOfferer: boolean, sendRaw: (msg: any) => void) {
    super();
    this.isOfferer = isOfferer;
    this.clock = new ClockSync(sendRaw);
  }

  toPeerTime(t: number): number {
    return t + this.clock.offset;
  }

  abstract send(data: any): void;
  abstract close(): void;

  protected emitClose() {
    if (this.closed) return;
    this.closed = true;
    this.dispatchEvent(new Event("close"));
  }

  protected emitMessage(data: any) {
    this.dispatchEvent(new MessageEvent("message", { data }));
  }
}

// WebRTC DataChannel方式。wsはシグナリング専用で、開通したら閉じる。
export class P2PSocket extends BaseTransport {
  ws: WebSocket;
  peerConnection: RTCPeerConnection;
  dataChannel?: RTCDataChannel;
  private remoteReady: Promise<void>;
  private resolveRemote!: () => void;

  constructor(ws: WebSocket, isOfferer: boolean) {
    super(isOfferer, (msg) => {
      if (this.dataChannel?.readyState === "open") {
        this.dataChannel.send(JSON.stringify(msg));
      }
    });
    this.ws = ws;
    this.peerConnection = new RTCPeerConnection({ iceServers: iceServers() });
    this.remoteReady = new Promise((resolve) => {
      this.resolveRemote = resolve;
    });
    this.setupWebSocket();
    this.setupPeerConnection();
  }

  private setupWebSocket() {
    this.ws.addEventListener("message", async (event) => {
      // DataChannel開通後はwsを使わない (開通時に閉じる)
      if (this.dataChannel?.readyState === "open") return;
      const message = JSON.parse(event.data);
      if (message.type === "peer-left") {
        this.close();
      } else if (message.sdp) {
        await this.peerConnection.setRemoteDescription(message.sdp);
        this.resolveRemote();
        if (message.sdp.type === "offer") {
          const answer = await this.peerConnection.createAnswer();
          await this.peerConnection.setLocalDescription(answer);
          this.ws.send(JSON.stringify({ sdp: answer }));
        }
      } else if (message.candidate) {
        // リモート記述が入る前に候補が届いても落とさない
        await this.remoteReady;
        try {
          await this.peerConnection.addIceCandidate(message.candidate);
        } catch (_e) { /* 古い候補は無視 */ }
      }
    });
    this.ws.addEventListener("close", () => {
      if (this.dataChannel?.readyState !== "open") {
        this.close();
      }
    });
  }

  private setupPeerConnection() {
    this.peerConnection.addEventListener("icecandidate", (event) => {
      if (event.candidate && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ candidate: event.candidate }));
      }
    });

    if (this.isOfferer) {
      this.dataChannel = this.peerConnection.createDataChannel("data");
      this.setupDataChannel(this.dataChannel);

      this.peerConnection.createOffer().then(async (offer) => {
        await this.peerConnection.setLocalDescription(offer);
        this.ws.send(JSON.stringify({ sdp: offer }));
      });
    } else {
      this.peerConnection.addEventListener("datachannel", (event) => {
        this.dataChannel = event.channel;
        this.setupDataChannel(this.dataChannel);
      });
    }

    this.peerConnection.addEventListener("connectionstatechange", () => {
      const state = this.peerConnection.connectionState;
      if (state === "closed" || state === "failed") {
        this.close();
      }
    });
    addEventListener("beforeunload", () => {
      this.peerConnection.close();
      this.ws.close();
    });
  }

  private setupDataChannel(channel: RTCDataChannel) {
    channel.addEventListener("open", () => {
      // シグナリング完了。以後はP2Pのみで、wsは閉じる
      // (サーバー側では部屋が削除され、相手のwsも閉じられるが影響しない)
      this.ws.close();
      this.clock.start();
      this.dispatchEvent(new Event("connect"));
    });
    channel.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (this.clock.handle(message)) return;
      this.emitMessage(message.data);
    });
    channel.addEventListener("close", () => {
      this.close();
    });
  }

  close() {
    if (this.closed) return;
    try {
      this.peerConnection.close();
    } catch (_e) { /* ignore */ }
    try {
      this.ws.close();
    } catch (_e) { /* ignore */ }
    this.emitClose();
  }

  send(data: any) {
    if (!this.dataChannel || this.dataChannel.readyState !== "open") {
      throw new Error("Data channel is not open");
    }
    this.dataChannel.send(JSON.stringify({ data }));
  }
}

// ws中継方式。マッチングしたwsをそのまま対戦データの中継に使う。
export class RelaySocket extends BaseTransport {
  ws: WebSocket;

  constructor(ws: WebSocket, isOfferer: boolean) {
    super(isOfferer, (msg) => {
      if (this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify(msg));
      }
    });
    this.ws = ws;
    this.ws.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.type === "peer-left") {
        this.close();
        return;
      }
      if (this.clock.handle(message)) return;
      if (message.data !== undefined) this.emitMessage(message.data);
    });
    this.ws.addEventListener("close", () => {
      this.close();
    });
    addEventListener("beforeunload", () => {
      this.ws.close();
    });
    // ペアリング済みなので即接続扱い。時計同期を開始する
    queueMicrotask(() => {
      this.clock.start();
      this.dispatchEvent(new Event("connect"));
    });
  }

  close() {
    if (this.closed) return;
    try {
      this.ws.close();
    } catch (_e) { /* ignore */ }
    this.emitClose();
  }

  send(data: any) {
    if (this.ws.readyState !== WebSocket.OPEN) {
      throw new Error("WebSocket is not open");
    }
    this.ws.send(JSON.stringify({ data }));
  }
}

// wsサーバーに接続してペアリングを待つ。
// 満室は Error("room-full")、相手離脱・切断は Error("peer-left") でreject。
function pair(wsurl: string): Promise<[WebSocket, number, number]> {
  const ws = new WebSocket(wsurl);
  return new Promise((resolve, reject) => {
    let settled = false;
    const fail = (message: string) => {
      if (!settled) {
        settled = true;
        reject(new Error(message));
      }
    };
    const onMessage = (event: MessageEvent) => {
      const message = JSON.parse(event.data);
      if (message.type === "room-full") return fail("room-full");
      if (message.type === "peer-left") return fail("peer-left");
      if (typeof message.side === "number" && typeof message.box === "number") {
        settled = true;
        ws.removeEventListener("message", onMessage);
        resolve([ws, message.side, message.box]);
      }
    };
    ws.addEventListener("message", onMessage);
    ws.addEventListener("close", () => fail("peer-left"));
    ws.addEventListener("error", () => fail("peer-left"));
  });
}

export async function createGameSocket(
  wsurl: string,
  mode: TransportMode = "webrtc",
): Promise<[GameTransport, number]> {
  const [ws, side, box] = await pair(wsurl);
  const transport: GameTransport = mode === "ws"
    ? new RelaySocket(ws, side === 0)
    : new P2PSocket(ws, side === 0);
  await new Promise<void>((resolve, reject) => {
    transport.addEventListener("connect", () => resolve());
    transport.addEventListener("close", () => reject(new Error("peer-left")));
  });
  return [transport, box];
}

export function createP2PSocket(
  wsurl: string,
): Promise<[GameTransport, number]> {
  return createGameSocket(wsurl, "webrtc");
}
