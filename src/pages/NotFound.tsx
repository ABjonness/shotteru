import { Link } from "react-router-dom";
import MobileShell from "@/components/room/MobileShell";
import { ui } from "@/components/room/styles";

const NotFound = () => (
  <MobileShell title="Fant ikke siden">
    <p>Adressen finnes ikke. Sjekk at den er riktig skrevet.</p>
    <Link to="/" className={ui.primary}>
      Til Shotteru
    </Link>
  </MobileShell>
);

export default NotFound;
