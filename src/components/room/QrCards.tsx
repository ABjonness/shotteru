import { QRCodeSVG } from "qrcode.react";
import type { ReactNode } from "react";
import { suggestUrl } from "@/lib/realtime/codes";
import type { RoomStatus } from "@/hooks/useRoom";

interface CardProps {
  url: string;
  label: string;
  testId: string;
  /** Bredden på selve koden, for eksempel "14rem" eller "calc(var(--u) * 14)". */
  size?: string;
  className?: string;
  children?: ReactNode;
}

const isLocalhost = () => ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);

/** Mørk kode på hvit flate i alle temaer. Fire ruter stille sone ligger i selve bildet. */
const QrCard = ({ url, label, testId, size = "12rem", className = "", children }: CardProps) => (
  <div
    data-testid={testId}
    data-url={url}
    className={`inline-flex max-w-full flex-col items-center gap-[0.3em] rounded-2xl bg-white p-[0.5em] text-center leading-tight text-black ${className}`}
    style={{ width: `calc(${size} + 1em)` }}
  >
    <QRCodeSVG
      value={url}
      level="M"
      marginSize={4}
      bgColor="#ffffff"
      fgColor="#000000"
      title={label}
      role="img"
      style={{ width: "100%", height: "auto", display: "block" }}
    />
    {children}
    {isLocalhost() && (
      <p className="text-[0.75em]">Mobiler når ikke localhost. Åpne Shotteru på den vanlige nettadressen.</p>
    )}
  </div>
);

type QrProps = Pick<CardProps, "size" | "className">;

interface RoomQrProps extends QrProps {
  url: string;
  status?: RoomStatus;
}

const Offline = ({ status }: { status?: RoomStatus }) =>
  status === "frakoblet" ? <p className="text-[0.75em]">Mobil virker ikke akkurat nå</p> : null;

export const JoinQr = ({ url, code, status, ...rest }: RoomQrProps & { code: string }) => (
  <QrCard url={url} label={`QR-kode for å bli med, romkode ${code}`} testId="qr-bli-med" {...rest}>
    <p className="font-bold">Bli med</p>
    <p data-testid="romkode" className="text-[1.5em] font-black tracking-[0.12em]">
      {code}
    </p>
    <Offline status={status} />
  </QrCard>
);

export const RemoteQr = ({ url, status, ...rest }: RoomQrProps) => (
  <QrCard url={url} label="QR-kode for fjernkontrollen" testId="qr-fjern" {...rest}>
    <p className="font-bold">Fjernkontroll</p>
    <p className="text-[0.75em]">Bare for verten. Den som skanner, kan styre spillet.</p>
    <Offline status={status} />
  </QrCard>
);

export const SuggestQr = ({ themeId, ...rest }: QrProps & { themeId?: string }) => (
  <QrCard url={suggestUrl(themeId)} label="QR-kode for å skrive forslag på mobilen" testId="qr-forslag" {...rest}>
    <p className="font-bold">Skriv forslag på mobilen</p>
  </QrCard>
);
