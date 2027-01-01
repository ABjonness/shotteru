import type { Clock } from "@/lib/game/types";
import { guestTopic, remoteTopic, type Room } from "./codes";
import { RoomHost, type HostActions, type HostAnswer, type HostSnapshot } from "./host";
import { STATUS_EVERY, STATUS_GAP } from "./limits";
import type { Channel, ChannelStatus, Transport } from "./types";

/** Sender status på én kanal: ved endring, på forespørsel og jevnlig. Aldri tettere enn STATUS_GAP. */
class Line {
  status: ChannelStatus = "frakoblet";
  private channel: Channel;
  private timer: unknown = null;
  private lastSent = -Infinity;
  private lastContent = "";
  private closed = false;

  constructor(
    transport: Transport,
    topic: string,
    private readonly clock: Clock,
    receive: (msg: unknown) => HostAnswer,
    private readonly build: () => object,
    onStatus: () => void,
  ) {
    this.channel = transport.open(topic);
    this.channel.onMessage((msg) => {
      if (this.closed) return;
      const { reply, wantsStatus } = receive(msg);
      if (reply) this.channel.send(reply);
      if (wantsStatus) this.sendSoon();
    });
    this.channel.onStatus((status) => {
      if (this.closed || status === this.status) return;
      this.status = status;
      if (status === "tilkoblet") this.sendNow();
      else this.clear();
      onStatus();
    });
  }

  changed() {
    if (this.status === "tilkoblet" && this.content() !== this.lastContent) this.sendSoon();
  }

  close() {
    this.closed = true;
    this.clear();
    this.channel.close();
  }

  private content() {
    return JSON.stringify({ ...this.build(), at: 0 });
  }

  private sendSoon() {
    if (this.status !== "tilkoblet") return;
    const now = this.clock.now();
    const wait = this.lastSent + STATUS_GAP - now;
    // Er klokken stilt bakover, kan ventetiden bli meningsløs lang.
    if (wait <= 0 || wait > STATUS_GAP) this.sendNow();
    else this.plan(wait);
  }

  private sendNow() {
    this.lastSent = this.clock.now();
    this.lastContent = this.content();
    this.channel.send(this.build());
    this.plan(STATUS_EVERY);
  }

  private plan(ms: number) {
    this.clear();
    this.timer = this.clock.setTimeout(() => {
      this.timer = null;
      this.sendNow();
    }, ms);
  }

  private clear() {
    if (this.timer !== null) this.clock.clearTimeout(this.timer);
    this.timer = null;
  }
}

export interface ServerOptions {
  transport: Transport;
  clock: Clock;
  room: Room;
  snapshot(): HostSnapshot;
  actions: HostActions;
  onStatus(status: ChannelStatus): void;
}

/** TV-ens side: to adskilte kanaler, én for gjester og én for fjernkontrollen. */
export class RoomServer {
  private guest: Line;
  private remote: Line;
  private reported: ChannelStatus = "frakoblet";

  constructor(options: ServerOptions) {
    const { transport, clock, room } = options;
    const host = new RoomHost({ now: clock.now, snapshot: options.snapshot, actions: options.actions });
    const report = () => {
      const status = this.guest?.status === "tilkoblet" && this.remote?.status === "tilkoblet" ? "tilkoblet" : "frakoblet";
      if (status !== this.reported) options.onStatus((this.reported = status));
    };
    this.guest = new Line(transport, guestTopic(room.code), clock, (m) => host.guest(m), () => host.guestStatus(), report);
    this.remote = new Line(transport, remoteTopic(room.key), clock, (m) => host.remote(m), () => host.remoteStatus(), report);
  }

  /** Kalles når noe i spillet kan ha endret seg. */
  changed() {
    this.guest.changed();
    this.remote.changed();
  }

  close() {
    this.guest.close();
    this.remote.close();
  }
}
