import { JoinQr, RemoteQr } from "@/components/room/QrCards";
import type { useRoom } from "@/hooks/useRoom";
import { BUTTON } from "./styles";

/** QR-koder for gjester og verten, og bytte av kode. */
const RoomSection = ({ room }: { room: ReturnType<typeof useRoom> }) => (
  <div className="flex flex-col gap-4">
    <div className="flex flex-wrap gap-4">
      <JoinQr url={room.joinUrl} code={room.code} status={room.status} size="12rem" />
      <RemoteQr url={room.remoteUrl} status={room.status} size="12rem" />
    </div>
    <p>Med «Ny kode» slutter de gamle QR-kodene å virke. Deltakerne blir stående.</p>
    <button type="button" className={`${BUTTON} self-start`} onClick={room.renew}>
      Ny kode
    </button>
  </div>
);

export default RoomSection;
