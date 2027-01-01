import { useCallback, useEffect, useState } from "react";

interface WebkitDocument extends Document {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => void;
}
interface WebkitElement extends HTMLElement {
  webkitRequestFullscreen?: () => void;
}

const doc = () => document as WebkitDocument;
const root = () => document.documentElement as WebkitElement;

const isActive = () => !!(doc().fullscreenElement ?? doc().webkitFullscreenElement);

const isSupported = () =>
  !!(root().requestFullscreen ?? root().webkitRequestFullscreen) &&
  (doc().fullscreenEnabled ?? doc().webkitFullscreenEnabled ?? true);

/** Fullskjerm for hele siden. active følger nettleseren, også når brukeren går ut med Esc. */
export function useFullscreen() {
  const [supported] = useState(isSupported);
  const [active, setActive] = useState(isActive);

  useEffect(() => {
    const update = () => setActive(isActive());
    update();
    const events = ["fullscreenchange", "webkitfullscreenchange"];
    events.forEach((e) => document.addEventListener(e, update));
    return () => events.forEach((e) => document.removeEventListener(e, update));
  }, []);

  const toggle = useCallback(async () => {
    if (!isSupported()) return;
    try {
      if (isActive()) await (doc().exitFullscreen ?? doc().webkitExitFullscreen)?.call(document);
      else await (root().requestFullscreen ?? root().webkitRequestFullscreen)?.call(root());
    } catch {
      // Nettleseren sa nei. Ikonet følger den faktiske tilstanden.
    }
  }, []);

  return { supported, active, toggle };
}
