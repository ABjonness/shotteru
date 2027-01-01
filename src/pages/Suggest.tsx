import { Link, useLocation, useSearchParams } from "react-router-dom";
import MobileShell from "@/components/room/MobileShell";
import { findTheme, ui } from "@/components/room/styles";
import SuggestForm from "@/components/suggest/SuggestForm";

/** /forslag?tema=sommer. Temaet kommer fra QR-koden på TV-en. */
const Suggest = () => {
  const [params] = useSearchParams();
  const theme = findTheme(params.get("tema"));
  const from = (useLocation().state as { from?: unknown } | null)?.from;
  const back = typeof from === "string" && /^\/bli-med(\/[A-Z0-9]+)?$/.test(from) ? from : null;

  return (
    <MobileShell title="Foreslå forbedring" themeId={theme.id}>
      <SuggestForm themeName={theme.name} />
      {back && (
        <Link to={back} className={`${ui.link} self-start`}>
          Tilbake til «Bli med»
        </Link>
      )}
    </MobileShell>
  );
};

export default Suggest;
