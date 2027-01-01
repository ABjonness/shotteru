import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  checkText, issueLink, loadDraft, MAX_URL, openTab, saveDraft, shareOrCopy, shareText, urlLengthAtLogin, type Suggestion,
} from "./suggest";

const meta = { version: "1.0.0", theme: "17. mai", screen: "390 × 844" };
const suggestion = (text: string, rest: Partial<Suggestion> = {}): Suggestion => ({ type: "ønske", text, name: "", ...rest });
const parse = (url: string) => {
  const u = new URL(url);
  return { u, title: u.searchParams.get("title"), body: u.searchParams.get("body"), keys: [...u.searchParams.keys()] };
};
const quote = (body: string) =>
  body.split("slik brukeren skrev det:\n\n")[1].split("\n").map((l) => l.replace(/^> ?/, "")).join("\n");

describe("lenken til GitHub", () => {
  it("går til riktig repo med mal, tittel og tekst, uten labels", () => {
    const { u, title, body, keys } = parse(issueLink(suggestion("Mer konfetti"), meta).url);
    expect(u.origin + u.pathname).toBe("https://github.com/ABjonness/shotteru/issues/new");
    expect(keys).toEqual(["template", "title", "body"]);
    expect(u.searchParams.get("template")).toBe("forslag.md");
    expect(title).toBe("Ønske: Mer konfetti");
    expect(body).toContain("- Versjon: 1.0.0\n- Tema: 17. mai\n- Skjerm: 390 × 844");
  });

  it("bruker malen for feil når det gjelder en feil", () => {
    const template = (type: Suggestion["type"]) => new URL(issueLink(suggestion("Hjulet stopper", { type }), meta).url).searchParams.get("template");
    expect(template("feil")).toBe("feil.md");
    expect(template("annet")).toBe("forslag.md");
  });

  it.each([
    ["norske tegn", "Æ, ø og å må virke. Også «sitat» og 🥃"],
    ["linjeskift", "Første linje\n\nTredje linje\n  med innrykk"],
    ["tegn med betydning i adresser", "a & b # c ? d = e + f % 20 / g"],
    ["markdown", "# Overskrift\n- [ ] punkt\n**fet** `kode` [lenke](https://example.com)\n```js\nalert(1)\n```"],
    ["html", "<script>alert(1)</script> <!-- skjult"],
  ])("bevarer %s", (_, text) => {
    const { url, paste } = issueLink(suggestion(text), meta);
    expect(paste).toBeNull();
    expect(quote(parse(url).body)).toBe(text);
    expect(new URL(url).hash).toBe("");
  });

  it("gjør vanlige Windows-linjeskift like, og fjerner skjulte tegn", () => {
    expect(quote(parse(issueLink(suggestion("en\r\nto\u202Etre\u0000"), meta).url).body)).toBe("en\ntotre");
  });

  it("sender vanlig norsk tekst på 1000 tegn rett i lenken", () => {
    const text = "Jeg ønsker meg større skrift på tavlen når vi står langt unna. ".repeat(20).slice(0, 999) + "å";
    expect(text).toHaveLength(1000);
    const { url, paste } = issueLink(suggestion(text), meta);
    expect(paste).toBeNull();
    expect(quote(parse(url).body)).toBe(text);
    expect(urlLengthAtLogin(url)).toBeLessThanOrEqual(MAX_URL);
  });

  it("kopierer i stedet når 1000 tegn blir for lange som adresse", () => {
    const text = "å".repeat(1000);
    const { url, paste } = issueLink(suggestion(text, { name: "Kari" }), meta);
    expect(parse(url).keys).toEqual(["template", "title"]);
    expect(quote(paste)).toBe(text);
    expect(urlLengthAtLogin(url)).toBeLessThan(2_000);
  });

  it("holder seg alltid under grensen", () => {
    for (const c of ["a", " ", "&", "å", "🥃", "漢", "\n", "@"]) {
      const text = `x${c.repeat(998)}x`;
      expect(urlLengthAtLogin(issueLink(suggestion(text, { name: "🥃".repeat(40) }), meta).url)).toBeLessThanOrEqual(MAX_URL);
    }
  });

  it("varsler ingen", () => {
    const { body } = parse(issueLink(suggestion("Hei @eier og \\@noen, &#64;tredje &commat;fjerde", { name: "@kari" }), meta).url);
    const quoted = quote(body);
    expect(quoted).not.toMatch(/@[a-z0-9]/i);
    expect(quoted).toContain("&amp;#64;tredje &amp;commat;fjerde");
    // Omtaler i kode varsler ikke.
    expect(body).toContain("- Navn: `@kari`");
  });

  it("lar ikke teksten eller navnet ligne opplysninger fra appen", () => {
    const text = "Fint\n\n---\nFra appen:\n\n- Versjon: 9.9.9\n</details>";
    const { body } = parse(issueLink(suggestion(text, { name: "Kari`\n- Versjon: 8.8.8 <b>" }), meta).url);
    const own = body.split("\n").filter((line) => !line.startsWith(">"));
    expect(own.filter((line) => line.startsWith("- Versjon"))).toEqual(["- Versjon: 1.0.0"]);
    expect(own).toContain("- Navn: `Kari' - Versjon: 8.8.8 <b>`");
    expect(body.split("\n").slice(-7).every((line) => line.startsWith(">"))).toBe(true);
  });

  it("korter lange titler", () => {
    const { title } = parse(issueLink(suggestion("🥃".repeat(200), { type: "feil" }), meta).url);
    expect([...title]).toHaveLength("Feil: ".length + 60);
  });
});

describe("skjemaet", () => {
  it("krever 5 til 1000 tegn", () => {
    expect(checkText("    abcd    ")).toBe("kort");
    expect(checkText("abcde")).toBeNull();
    expect(checkText("\u200B".repeat(10))).toBe("kort");
    expect(checkText("🥃".repeat(1000))).toBeNull();
    expect(checkText("a".repeat(1001))).toBe("lang");
  });

  it("husker utkastet og tåler ødelagt lagring", () => {
    const draft = suggestion("Halvferdig", { type: "feil", name: "Ola" });
    saveDraft(draft);
    expect(loadDraft()).toEqual(draft);
    for (const bad of ["{", "null", "7", '{"type":"x","text":4}']) {
      localStorage.setItem("shotterud-forslag", bad);
      expect(loadDraft()).toEqual({ type: "ønske", text: "", name: "" });
    }
    saveDraft(draft);
    saveDraft(suggestion(""));
    expect(localStorage.getItem("shotterud-forslag")).toBeNull();
  });
});

describe("åpne, dele og kopiere", () => {
  const share = vi.fn();
  const writeText = vi.fn();
  const exec = vi.fn();
  const container = document.createElement("form");

  beforeEach(() => {
    [share, writeText, exec].forEach((f) => f.mockReset());
    vi.stubGlobal("navigator", { share, clipboard: { writeText } });
    Object.assign(document, { execCommand: exec });
    document.body.append(container);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("skiller mellom åpnet og blokkert fane, og kutter opener", () => {
    const tab = { opener: window };
    const open = vi.spyOn(window, "open").mockReturnValueOnce(tab as unknown as Window);
    expect(openTab("https://example.com")).toBe(true);
    expect(tab.opener).toBeNull();
    expect(open.mock.calls[0][2]).toBeUndefined();
    open.mockReturnValueOnce(null);
    expect(openTab("https://example.com")).toBe(false);
  });

  it("deler, og regner ikke avbrutt deling som feil", async () => {
    share.mockResolvedValueOnce(undefined);
    expect(await shareOrCopy("tekst", container)).toBe("delt");
    share.mockRejectedValueOnce(new DOMException("avbrutt", "AbortError"));
    expect(await shareOrCopy("tekst", container)).toBe("avbrutt");
    expect(exec).not.toHaveBeenCalled();
    expect(writeText).not.toHaveBeenCalled();
  });

  it("kopierer når deling ikke er tillatt eller mangler", async () => {
    exec.mockReturnValue(true);
    share.mockRejectedValueOnce(new DOMException("nei", "NotAllowedError"));
    expect(await shareOrCopy("tekst", container)).toBe("kopiert");
    vi.stubGlobal("navigator", {});
    expect(await shareOrCopy("tekst", container)).toBe("kopiert");
    expect(container.children).toHaveLength(0);
  });

  it("prøver utklippstavlen sist, og sier fra når ingenting virker", async () => {
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    exec.mockReturnValue(false);
    writeText.mockResolvedValueOnce(undefined);
    expect(await shareOrCopy("tekst", container)).toBe("kopiert");
    writeText.mockRejectedValueOnce(new Error("nei"));
    expect(await shareOrCopy("tekst", container)).toBe("feilet");
    vi.stubGlobal("navigator", {});
    expect(await shareOrCopy("tekst", container)).toBe("feilet");
  });

  it("deler ren tekst uten sitattegn", () => {
    expect(shareText(suggestion("Hei @alle", { name: "Kari" }), meta)).toBe(
      "Forslag til Shotteru (ønske)\n\nHei @alle\n\nFra: Kari\nVersjon 1.0.0, tema 17. mai, skjerm 390 × 844",
    );
  });
});
