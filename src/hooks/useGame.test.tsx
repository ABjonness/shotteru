import { StrictMode } from "react";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useGame } from "./useGame";

const stored = (key: string) => JSON.parse(localStorage.getItem(`shotterud-${key}`) ?? "null");
/** jsdom lager en egen timer på 0 ms for hver lagring. De kjøres unna før vi teller. */
const gameTimers = () => {
  act(() => void vi.advanceTimersByTime(0));
  return vi.getTimerCount();
};
const mount = () => renderHook(() => useGame(), { wrapper: StrictMode });

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("useGame", () => {
  it("har én timer i StrictMode og rydder den ved avmontering", () => {
    const errors = vi.spyOn(console, "error");
    const { result, unmount } = mount();
    act(() => void result.current.addNames("Ola, Kari"));
    act(() => result.current.start());
    expect(result.current.state.phase).toBe("venter");
    expect(gameTimers()).toBe(1);
    act(() => result.current.spinNow());
    act(() => void vi.advanceTimersByTime(8_000));
    expect(result.current.state.history.spins).toBe(1);

    const last = result.current.state;
    unmount();
    expect(gameTimers()).toBe(0);
    result.current.stop();
    window.dispatchEvent(new Event("pageshow"));
    vi.advanceTimersByTime(3_600_000);
    expect(result.current.state).toBe(last);
    expect(errors).not.toHaveBeenCalled();
  });

  it("husker deltakere, innstillinger og historikk etter oppdatering av siden", () => {
    localStorage.setItem("shotterud-names", '["Ola"]');
    const first = mount();
    act(() => first.result.current.updateSettings({ showSeconds: 5 }));
    act(() => first.result.current.spinNow());
    act(() => void vi.advanceTimersByTime(5_500));
    const { players, settings, history } = first.result.current.state;
    expect(history.entries).toHaveLength(1);
    first.unmount();

    const { state } = mount().result.current;
    expect(state).toMatchObject({ players, settings, history, phase: "stoppet", running: false });
  });

  it("skriver bare når noe er endret", () => {
    const { result } = mount();
    act(() => void result.current.addNames("Ola"));
    const write = vi.spyOn(Storage.prototype, "setItem");
    act(() => result.current.stop());
    act(() => void result.current.addNames("ola"));
    act(() => result.current.updateSettings({ minTime: 180 }));
    act(() => result.current.removePlayer("finnes ikke"));
    expect(write).not.toHaveBeenCalled();
  });

  it("våkner én gang når fanen blir synlig", () => {
    const { result } = mount();
    act(() => void result.current.addNames("Ola"));
    act(() => result.current.start());
    vi.setSystemTime(Date.now() + 3_600_000);
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
    expect(result.current.state.phase).toBe("venter");
    hidden.mockReturnValue(false);
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
      window.dispatchEvent(new Event("pageshow"));
    });
    expect(result.current.state.phase).toBe("spinner");
    expect(gameTimers()).toBe(1);
  });

  it("endrer deltakere og gir beskjed om det som ble avvist", () => {
    const { result } = mount();
    act(() => {
      expect(result.current.addNames("Ola, Kari, ola").rejected).toEqual([{ name: "ola", reason: "duplikat" }]);
      // To endringer i samme hendelse må bygge på hverandre.
      result.current.addNames("Per");
    });
    const [ola, kari] = result.current.state.players;
    act(() => {
      expect(result.current.renamePlayer(ola.id, "kari")).toBe("duplikat");
      expect(result.current.renamePlayer(ola.id, "Nora")).toBeNull();
      result.current.setPaused(ola.id, true);
      result.current.removePlayer(kari.id);
    });
    expect(result.current.state.players).toMatchObject([{ id: ola.id, name: "Nora", paused: true }, { name: "Per" }]);
    expect(stored("names")).toEqual(["Nora", "Per"]);
  });
});
