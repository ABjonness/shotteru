import type { Channel, ChannelStatus, Transport } from "./types";

/** Erstatning for Supabase i tester: vinduer i samme nettleser. offline/online på vinduet virker som nettbrudd. */
export const localTransport: Transport = {
  open(topic): Channel {
    const bus = new BroadcastChannel(`shotteru:${topic}`);
    let status: ChannelStatus | null = null;
    let message: (msg: unknown) => void = () => {};
    let statusFn: (status: ChannelStatus) => void = () => {};
    let closed = false;

    const set = (next: ChannelStatus) => {
      if (closed || next === status) return;
      status = next;
      statusFn(next);
    };
    const offline = () => set("frakoblet");
    const online = () => set("tilkoblet");
    window.addEventListener("offline", offline);
    window.addEventListener("online", online);
    bus.onmessage = (e) => {
      if (status === "tilkoblet") message(e.data);
    };
    queueMicrotask(() => set(navigator.onLine ? "tilkoblet" : "frakoblet"));

    return {
      send: (msg) => {
        // Gjennom JSON, slik at bare det som tåler ekte nettverk, kommer fram.
        if (!closed && status === "tilkoblet") bus.postMessage(JSON.parse(JSON.stringify(msg)));
      },
      onMessage: (fn) => void (message = fn),
      onStatus: (fn) => void (statusFn = fn),
      close: () => {
        closed = true;
        window.removeEventListener("offline", offline);
        window.removeEventListener("online", online);
        bus.close();
      },
    };
  },
};
