/** Tilfeldig id. crypto.randomUUID finnes ikke på vanlig http, derfor getRandomValues. */
export const newId = (): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
