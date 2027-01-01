const KEY = "shotterud-sound";
const load = async () => {
  vi.resetModules();
  // React må lastes på nytt sammen med hooken, derfor hentes renderHook også her.
  const [{ useSound }, rtl, sounds] = await Promise.all([
    import("./useSound"),
    import("@testing-library/react"),
    import("@/lib/sounds"),
  ]);
  return { useSound, rtl, sounds };
};

beforeEach(() => localStorage.clear());

describe("useSound", () => {
  it.each([
    [null, 0.8, false],
    ["{ødelagt", 0.8, false],
    ["null", 0.8, false],
    ['{"volume":"1","muted":"ja"}', 0.8, false],
    ['{"volume":7,"muted":true}', 0.8, true],
    ['{"volume":0.3,"muted":true}', 0.3, true],
    ['{"volume":0}', 0, false],
  ])("leser %s", async (saved, volume, muted) => {
    if (saved) localStorage.setItem(KEY, saved);
    const { useSound, rtl } = await load();
    const { result } = rtl.renderHook(() => useSound());
    expect(result.current).toMatchObject({ volume, muted });
  });

  it("lagrer og deler valget mellom komponenter", async () => {
    const { useSound, rtl } = await load();
    const a = rtl.renderHook(() => useSound());
    const b = rtl.renderHook(() => useSound());
    rtl.act(() => a.result.current.setVolume(4));
    rtl.act(() => a.result.current.toggleMuted());
    expect(b.result.current).toMatchObject({ volume: 1, muted: true });
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual({ volume: 1, muted: true });
  });

  it("tåler at lagringen er sperret", async () => {
    const { useSound, rtl } = await load();
    const { result } = rtl.renderHook(() => useSound());
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("full");
    });
    rtl.act(() => result.current.setMuted(true));
    expect(result.current.muted).toBe(true);
    spy.mockRestore();
  });
});
