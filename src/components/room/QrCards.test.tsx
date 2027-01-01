import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { JoinQr, RemoteQr, SuggestQr } from "./QrCards";

describe("QR-kodene", () => {
  it("har adressen i data-url, mørk kode på hvitt og stille sone", () => {
    render(
      <>
        <JoinQr url="https://example.com/bli-med/ABCD23" code="ABCD23" size="10rem" />
        <RemoteQr url="https://example.com/fjernkontroll#n" status="frakoblet" />
        <SuggestQr themeId="jul" />
      </>,
    );
    expect(screen.getByTestId("qr-bli-med")).toHaveAttribute("data-url", "https://example.com/bli-med/ABCD23");
    expect(screen.getByTestId("romkode")).toHaveTextContent(/^ABCD23$/);
    expect(screen.getByTestId("qr-fjern")).toHaveTextContent("Mobil virker ikke akkurat nå");
    expect(screen.getByTestId("qr-forslag")).toHaveAttribute("data-url", "http://localhost:3000/forslag?tema=jul");
    for (const svg of screen.getAllByRole("img")) {
      const [background, code] = svg.querySelectorAll("path");
      expect(background).toHaveAttribute("fill", "#ffffff");
      expect(code).toHaveAttribute("fill", "#000000");
      expect(code.getAttribute("d")).toMatch(/^M4[ ,]4/);
    }
    expect(screen.getAllByText(/Mobiler når ikke localhost/)).toHaveLength(3);
  });
});
