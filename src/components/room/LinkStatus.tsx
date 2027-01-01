import type { LinkState } from "@/lib/realtime/client";

const TEXT: Record<LinkState, string> = {
  kobler: "Kobler til",
  tilkoblet: "Koblet til TV-en",
  mistet: "Mistet kontakten med TV-en. Prøver igjen.",
  "ikke-funnet": "Fant ikke rommet",
  "uten-nett": "Får ikke koblet til. Sjekk nettet. Prøver igjen.",
};

/** Forbindelsen til TV-en, alltid på samme plass. Leses opp når den endrer seg. */
const LinkStatus = ({ link, notFound = TEXT["ikke-funnet"] }: { link: LinkState; notFound?: string }) => {
  const ok = link === "tilkoblet";
  const waiting = link === "kobler";
  return (
    <p
      role="status"
      data-testid="forbindelse"
      data-status={link}
      className={`flex min-h-[2.75rem] items-center gap-3 rounded-xl px-3 py-2 ${
        ok || waiting ? "bg-[var(--btn-bg)] text-[var(--btn-text)]" : "border-2 border-[var(--danger)] font-semibold"
      }`}
    >
      <span
        aria-hidden="true"
        className={`h-3 w-3 shrink-0 rounded-full ${
          ok ? "bg-[var(--btn-text)]" : waiting ? "border-2 border-[var(--btn-text)]" : "bg-[var(--danger)]"
        }`}
      />
      {link === "ikke-funnet" ? notFound : TEXT[link]}
    </p>
  );
};

export default LinkStatus;
