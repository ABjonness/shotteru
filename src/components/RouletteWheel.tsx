import { useLayoutEffect, useMemo, useRef } from "react";
import { fontFamily, type Stage } from "@/components/game/stage";
import { canvasMeasure, fitFont } from "@/lib/fitText";
import { slotCandidate, TARGET_SLOT, type Candidate, type Round } from "@/lib/game";
import { playTickSound } from "@/lib/sounds";

interface RouletteWheelProps {
  /** Hjulets nummer i runden, 0 til 2. */
  index: number;
  /** Hvor mange hjul som vises samtidig. */
  count: number;
  round: Round | null;
  /** Navnene som vises før første runde. */
  idleNames: Candidate[];
  stage: Stage;
  reducedMotion: boolean;
}

/** Minste tid mellom to klikk, så de ikke går i ett. */
const TICK_GAP = 70;
const WEIGHT = 800;

const mod = (a: number, n: number) => ((a % n) + n) % n;
const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);

/**
 * Viser det motoren har trukket. Plassen følger klokken, og skrives rett i DOM uten React.
 * Noen få navnefelter brukes om igjen mens stripen går.
 */
const RouletteWheel: React.FC<RouletteWheelProps> = ({ index, count, round, idleNames, stage, reducedMotion }) => {
  const strip = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLSpanElement>(null);

  const wheel = round?.wheels[index] ?? null;
  const resting = !wheel;
  const names = wheel ? round!.candidates : idleNames;
  const { u, wide, wheelWidth } = stage;

  const { slotWidth, sizes } = useMemo(() => {
    const family = fontFamily();
    const base = (wide ? [5.6, 4.6, 3.6][count - 1] : 3.2) * u;
    const pad = 2 * u;
    const longest = Math.max(0, ...names.map((c) => canvasMeasure(c.name, `${WEIGHT} ${base}px ${family}`)));
    // Feltet er smalt nok til at naboene synes, og utvides bare når lange navn ellers ble for små.
    const roomy = Math.max((wide ? 21 : 15) * u, Math.min(longest * 1.02 + pad, (wide ? 29 : 20) * u));
    const readable = (longest * 1.02 * ([2.95, 2.95, 2.3][count - 1] * u)) / base + pad;
    // I ro vises flasken, så navnene ved siden av får plassen sin uansett lengde.
    const slotWidth = resting ? Math.round((wide ? 21 : 15) * u) : Math.round(Math.min((wide ? [53, 44, 44][count - 1] : 31) * u, Math.max(roomy, readable)));
    const sizes = names.map(
      ({ name }) => fitFont({ text: name, maxWidth: (slotWidth - pad) * 0.985, base, min: (wide ? 2.1 : 1.6) * u, weight: WEIGHT, family }).size,
    );
    return { slotWidth, sizes };
  }, [names, count, u, wide, resting]);

  const reach = Math.ceil(wheelWidth / 2 / slotWidth);

  const startedAt = round?.startedAt ?? 0;
  const winner = wheel?.candidateIndex ?? 0;
  const duration = wheel?.duration ?? 0;
  const isLast = index === count - 1;

  useLayoutEffect(() => {
    if (!names.length) return;
    const strips = [strip.current!, copy.current!].map((el) => ({
      el,
      nodes: [...el.children] as HTMLElement[],
      slots: [] as (number | undefined)[],
    }));

    const draw = (position: number) => {
      const center = Math.round(position);
      for (const { el, nodes, slots } of strips) {
        el.style.transform = `translate3d(${-position * slotWidth}px,0,0)`;
        const first = center - (nodes.length - 1) / 2;
        nodes.forEach((node, i) => {
          const slot = first + mod(i - first, nodes.length);
          if (slots[i] === slot) return;
          slots[i] = slot;
          const c = slotCandidate(slot, names.length, TARGET_SLOT, winner);
          node.style.transform = `translateX(${(slot - 0.5) * slotWidth}px)`;
          node.dataset.navn = names[c].name;
          const text = node.firstElementChild as HTMLElement;
          text.textContent = names[c].name;
          text.style.fontSize = `${sizes[c]}px`;
        });
      }
      return center;
    };

    const setCover = (text: string) => {
      cover.current!.textContent = text;
      cover.current!.hidden = !text;
    };

    if (!wheel) {
      draw(TARGET_SLOT);
      setCover("🥃");
      return;
    }

    let frame = 0;
    let lastSlot = -1;
    let lastTick = 0;
    const render = () => {
      const now = Date.now();
      const progress = Math.min(1, Math.max(0, (now - startedAt) / duration));
      const moving = progress < 1;
      setCover(moving && reducedMotion ? "Trekker" : "");
      const slot = draw(moving && !reducedMotion ? easeOut(progress) * TARGET_SLOT : TARGET_SLOT);
      if (!moving) return;
      // Ett hjul klikker, det som går lengst.
      if (isLast && !reducedMotion && slot !== lastSlot && now - lastTick >= TICK_GAP) {
        if (lastSlot >= 0) playTickSound();
        lastTick = now;
        lastSlot = slot;
      }
      frame = requestAnimationFrame(render);
    };
    render();
    return () => cancelAnimationFrame(frame);
  }, [names, sizes, slotWidth, reach, wheel, winner, startedAt, duration, reducedMotion, isLast]);

  const fields = (amount: number, testId: string) =>
    Array.from({ length: amount }, (_, i) => (
      <div key={i} className="s-navn" style={{ width: slotWidth, padding: `0 ${u}px` }} data-testid={testId}>
        <span className="s-kutt" />
      </div>
    ));

  return (
    <div className="s-hjul" data-testid="hjul" data-hjul={index} aria-hidden="true">
      <div ref={strip} className="s-stripe">{fields(2 * reach + 1, "hjul-navn")}</div>
      <div className="s-vindu" style={{ width: slotWidth }} data-testid="hjul-peker">
        {/* Samme stripe i vinduets farger, flyttet likt. */}
        <div ref={copy} className="s-stripe">{fields(3, "hjul-navn-vindu")}</div>
        <span ref={cover} className="s-dekke" />
      </div>
    </div>
  );
};

export default RouletteWheel;
