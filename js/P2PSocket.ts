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

import { network_delay } from "./state.ts";

export interface P2PSocketEventMap {
  connect: Event;
  message: MessageEvent<P2PMessageData>;
  close: Event;
}

export type P2PMessageData = {
  data: any;
  seq: number;
  recv?: undefined;
};
export type P2PMessageRecv = {
  recv: number;
  data?: undefined;
  seq?: undefined;
};
export type P2PMessage = P2PMessageData | P2PMessageRecv;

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

export class P2PSocket
  extends (EventTarget as typeof TypedEventTarget<P2PSocketEventMap>) {
  ws: WebSocket;
  isOfferer: boolean;
  peerConnection: RTCPeerConnection;
  dataChannel?: RTCDataChannel;
  seq: number = 0;
  seq2: number = -1;
  pending: P2PMessageData[] = [];
  notarrived: number[] = [];
  // 相手の時計 - 自分の時計 (ms)。接続直後のpingで推定する。
  clockOffset: number = 0;
  private clockSamples: { rtt: number; offset: number }[] = [];
  private remoteReady: Promise<void>;
  private resolveRemote!: () => void;
  private closed = false;

  constructor(ws: WebSocket, isOfferer: boolean) {
    super();
    this.ws = ws;
    this.isOfferer = isOfferer;
    this.peerConnection = new RTCPeerConnection({ iceServers: iceServers() });
    this.remoteReady = new Promise((resolve) => {
      this.resolveRemote = resolve;
    });
    this.setupWebSocket();
    this.setupPeerConnection();
  }

  // 自分の時刻を相手の時計での時刻に変換する
  toPeerTime(t: number): number {
    return t + this.clockOffset;
  }

  private setupWebSocket() {
    this.ws.addEventListener("message", async (event) => {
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
      if (!this.dataChannel || this.dataChannel.readyState !== "open") {
        this.close();
      }
    });
  }

  private setupPeerConnection() {
    this.peerConnection.addEventListener("icecandidate", (event) => {
      if (event.candidate) {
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

  private startClockSync(channel: RTCDataChannel) {
    let count = 0;
    const ping = () => {
      if (channel.readyState !== "open" || count >= 5) return;
      count++;
      channel.send(JSON.stringify({ __clock: Date.now() }));
      setTimeout(ping, 200);
    };
    ping();
  }

  private setupDataChannel(channel: RTCDataChannel) {
    channel.addEventListener("open", () => {
      this.startClockSync(channel);
      this.dispatchEvent(new Event("connect"));
    });
    channel.addEventListener("message", (event) => {
      const message = JSON.parse(event.data) as
        & P2PMessage
        & { __clock?: number; __clockReply?: [number, number] };
      if (message.__clock !== undefined) {
        channel.send(
          JSON.stringify({ __clockReply: [message.__clock, Date.now()] }),
        );
        return;
      }
      if (message.__clockReply !== undefined) {
        const [t0, peerNow] = message.__clockReply;
        const now = Date.now();
        const rtt = now - t0;
        const offset = peerNow - (t0 + now) / 2;
        this.clockSamples.push({ rtt, offset });
        // RTT最小のサンプルが最も正確
        const best = this.clockSamples.reduce((a, b) =>
          a.rtt <= b.rtt ? a : b
        );
        this.clockOffset = best.offset;
        return;
      }
      console.log(Date.now(), "recv", message);
      if (message.data !== undefined && message.seq !== undefined) {
        if (message.seq === this.seq2 + 1) {
          this.seq2++;
          this.dispatchEvent(new MessageEvent("message", { data: message }));
          this.processPending();
        } else if (message.seq > this.seq2 + 1) {
          this.pending.push(message);
        }
        channel.send(JSON.stringify({ recv: message.seq }));
      } else if (message.recv !== undefined) {
        console.log("Arrived message", message.recv);
        const index = this.notarrived.indexOf(message.recv);
        if (index !== -1) {
          this.notarrived.splice(index, 1);
        }
      }
    });

    channel.addEventListener("close", () => {
      this.close();
    });
  }

  private processPending() {
    if (this.pending.length === 0) return;
    this.pending.sort((a, b) => a.seq - b.seq);
    while (this.pending.length > 0 && this.pending[0].seq === this.seq2 + 1) {
      const message = this.pending.shift()!;
      this.seq2++;
      this.dispatchEvent(new MessageEvent("message", message));
    }
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    try {
      this.peerConnection.close();
    } catch (_e) { /* ignore */ }
    this.dispatchEvent(new Event("close"));
  }

  send(data: any) {
    console.log("send", data);
    if (!this.dataChannel || this.dataChannel.readyState !== "open") {
      throw new Error("Data channel is not open");
    }
    const message = { data, seq: this.seq++ };
    console.log("Sending message", message.seq);
    this.dataChannel.send(JSON.stringify(message));
    this.notarrived.push(message.seq);
    setTimeout(() => {
      if (this.notarrived.includes(message.seq)) {
        if (!this.dataChannel || this.dataChannel.readyState !== "open") {
          return;
        }
        console.log("Resending message", message.seq);
        this.dataChannel.send(JSON.stringify(message));
      }
    }, network_delay * 2);
  }
}

export function createP2PSocket(wsurl: string): Promise<[P2PSocket, number]> {
  const ws = new WebSocket(wsurl);
  return new Promise<[P2PSocket, number]>((resolve, reject) => {
    let settled = false;
    const onMessage = (event: MessageEvent) => {
      const message = JSON.parse(event.data);
      if (message.type === "room-full") {
        if (!settled) {
          settled = true;
          reject(new Error("room-full"));
        }
        return;
      }
      if (message.type === "peer-left") {
        if (!settled) {
          settled = true;
          reject(new Error("peer-left"));
        }
        return;
      }
      if (typeof message.side === "number" && typeof message.box === "number") {
        ws.removeEventListener("message", onMessage);
        const p2pSocket = new P2PSocket(ws, message.side === 0);
        p2pSocket.addEventListener("connect", () => {
          console.log("P2P connection established");
          if (!settled) {
            settled = true;
            resolve([p2pSocket, message.box]);
          }
        });
        p2pSocket.addEventListener("close", () => {
          if (!settled) {
            settled = true;
            reject(new Error("peer-left"));
          }
        });
      }
    };
    ws.addEventListener("message", onMessage);
    ws.addEventListener("close", () => {
      if (!settled) {
        settled = true;
        reject(new Error("peer-left"));
      }
    });
  });
}
