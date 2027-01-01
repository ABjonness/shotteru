import { beforeEach, describe, expect, it } from "vitest";
import { guestTopic, isKey, joinUrl, loadRoom, newCode, newKey, newRoom, parseCode, remoteTopic, remoteUrl, suggestUrl } from "./codes";

beforeEach(() => localStorage.clear());

describe("romkode og nøkkel", () => {
  it("bruker seks tegn uten like tegn, og alle tegnene like ofte", () => {
    const counts = new Map<string, number>();
    for (let i = 0; i < 8000; i++) {
      const code = newCode();
      expect(code).toMatch(/^[2-9A-HJ-NP-Z]{6}$/);
      for (const c of code) counts.set(c, (counts.get(c) ?? 0) + 1);
    }
    expect(counts.size).toBe(32);
    // 48 000 tegn fordelt på 32 gir 1500 av hver, med standardavvik på omtrent 38.
    for (const n of counts.values()) expect(Math.abs(n - 1500)).toBeLessThan(230);
  });

  it("lager nøkler på 144 biter som aldri er like", () => {
    const keys = new Set(Array.from({ length: 2000 }, newKey));
    expect(keys.size).toBe(2000);
    for (const key of keys) expect(isKey(key)).toBe(true);
  });

  it("retter romkoder skrevet for hånd og avviser resten", () => {
    expect(parseCode(" abc-d2 3")).toBe("ABCD23");
    for (const bad of [undefined, "", "ABC", "ABCD230", "ABCDO1", "<b>abc", "ABCD2Å"]) expect(parseCode(bad)).toBeNull();
  });

  it("husker rommet, og lager nytt når det lagrede er ødelagt", () => {
    const room = loadRoom();
    expect(loadRoom()).toEqual(room);
    const broken = ["{", "null", "[]", '{"code":"ABCD23"}', '{"code":"abc","key":"x"}', JSON.stringify({ ...room, key: 7 })];
    for (const bad of broken) {
      localStorage.setItem("shotterud-room", bad);
      const next = loadRoom();
      expect(next.key).not.toBe(room.key);
      expect(loadRoom()).toEqual(next);
    }
  });

  it("holder nøkkelen ute av gjestelenken, og legger den i fragmentet", () => {
    const room = newRoom();
    expect(joinUrl(room.code)).toBe(`http://localhost:3000/bli-med/${room.code}`);
    expect(joinUrl(room.code) + guestTopic(room.code)).not.toContain(room.key);
    const url = new URL(remoteUrl(room.key));
    expect(url.hash).toBe(`#${room.key}`);
    expect(url.pathname + url.search).toBe("/fjernkontroll");
    expect(remoteTopic(room.key)).not.toContain(room.code);
    expect(suggestUrl("17mai")).toBe("http://localhost:3000/forslag?tema=17mai");
  });
});
