import React, { useMemo } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { themeImageMap } from "@/lib/themeImages";
import { useTheme } from "./ThemeProvider";

/** Få og rolige elementer, slik at hjulet flyter i 4K. */
const COUNT = 14;

interface ThemeAnimConfig {
  animation: string;
  /** Bare transform og opacity. Raskeste lysskifte er under ett per sekund. */
  keyframes: string;
  opacity: number;
  sizeRange: [number, number];
}

const themeAnimations: Record<string, ThemeAnimConfig> = {
  "17mai": {
    opacity: 0.4,
    sizeRange: [1.5, 3],
    animation: "mai17Float",
    keyframes: `@keyframes mai17Float {
      0% { transform: translateY(110vh) rotate(0deg) scale(0.5); opacity: 0; }
      10% { opacity: var(--op); transform: translateY(90vh) rotate(20deg) scale(1); }
      50% { transform: translateY(50vh) rotate(-10deg) translateX(var(--drift)) scale(1.1); }
      90% { opacity: var(--op); }
      100% { transform: translateY(-10vh) rotate(360deg) translateX(calc(var(--drift) * -1)) scale(0.8); opacity: 0; }
    }`,
  },
  sommer: {
    opacity: 0.35,
    sizeRange: [1.5, 3.5],
    animation: "sommerPulse",
    keyframes: `@keyframes sommerPulse {
      0% { transform: translateY(-10%) scale(0.3) rotate(0deg); opacity: 0; }
      15% { opacity: var(--op); }
      50% { transform: translateY(50vh) scale(1.2) rotate(180deg); opacity: var(--op); }
      85% { opacity: var(--op); }
      100% { transform: translateY(110vh) scale(0.5) rotate(360deg); opacity: 0; }
    }`,
  },
  strand: {
    opacity: 0.35,
    sizeRange: [1.5, 3],
    animation: "strandWave",
    keyframes: `@keyframes strandWave {
      0% { transform: translateX(-10vw) translateY(var(--startY)) rotate(0deg); opacity: 0; }
      10% { opacity: var(--op); }
      25% { transform: translateX(25vw) translateY(calc(var(--startY) - 3vh)); }
      50% { transform: translateX(50vw) translateY(calc(var(--startY) + 2vh)) rotate(180deg); }
      75% { transform: translateX(75vw) translateY(calc(var(--startY) - 2vh)); }
      90% { opacity: var(--op); }
      100% { transform: translateX(110vw) translateY(var(--startY)) rotate(360deg); opacity: 0; }
    }`,
  },
  vinter: {
    opacity: 0.5,
    sizeRange: [0.8, 2.5],
    animation: "snowFall",
    keyframes: `@keyframes snowFall {
      0% { transform: translateY(-5vh) translateX(0) rotate(0deg); opacity: 0; }
      5% { opacity: var(--op); }
      25% { transform: translateY(25vh) translateX(var(--drift)) rotate(90deg); }
      50% { transform: translateY(50vh) translateX(calc(var(--drift) * -0.5)) rotate(180deg); }
      75% { transform: translateY(75vh) translateX(var(--drift)) rotate(270deg); }
      95% { opacity: var(--op); }
      100% { transform: translateY(105vh) translateX(0) rotate(360deg); opacity: 0; }
    }`,
  },
  host: {
    opacity: 0.45,
    sizeRange: [1.2, 2.8],
    animation: "leafFall",
    keyframes: `@keyframes leafFall {
      0% { transform: translateY(-5vh) translateX(0) rotate(0deg) scaleX(1); opacity: 0; }
      5% { opacity: var(--op); }
      20% { transform: translateY(20vh) translateX(var(--drift)) rotate(45deg) scaleX(-1); }
      40% { transform: translateY(40vh) translateX(calc(var(--drift) * -1)) rotate(120deg) scaleX(1); }
      60% { transform: translateY(60vh) translateX(var(--drift)) rotate(200deg) scaleX(-1); }
      80% { transform: translateY(80vh) translateX(calc(var(--drift) * -0.5)) rotate(300deg) scaleX(1); }
      95% { opacity: var(--op); }
      100% { transform: translateY(105vh) translateX(0) rotate(360deg); opacity: 0; }
    }`,
  },
  jul: {
    opacity: 0.45,
    sizeRange: [1.2, 3],
    animation: "julFall",
    keyframes: `@keyframes julFall {
      0% { transform: translateY(-5vh) rotate(0deg) scale(0.5); opacity: 0; }
      10% { opacity: var(--op); transform: scale(1); }
      30% { transform: translateY(30vh) translateX(var(--drift)) rotate(30deg) scale(1.1); }
      60% { transform: translateY(60vh) translateX(calc(var(--drift) * -0.7)) rotate(-15deg) scale(0.9); }
      90% { opacity: var(--op); }
      100% { transform: translateY(105vh) rotate(10deg) scale(0.7); opacity: 0; }
    }`,
  },
  halloween: {
    opacity: 0.5,
    sizeRange: [1.5, 3.5],
    animation: "spookyFloat",
    keyframes: `@keyframes spookyFloat {
      0% { transform: translateY(110vh) scale(0.2) rotate(0deg); opacity: 0; }
      15% { opacity: var(--op); transform: translateY(85vh) scale(1) rotate(10deg); }
      30% { transform: translateY(65vh) scale(1.3) translateX(var(--drift)) rotate(-5deg); }
      50% { transform: translateY(50vh) scale(0.8) translateX(calc(var(--drift) * -1)) rotate(15deg); }
      70% { transform: translateY(30vh) scale(1.2) translateX(var(--drift)) rotate(-10deg); }
      90% { opacity: var(--op); }
      100% { transform: translateY(-10vh) scale(0.5) rotate(360deg); opacity: 0; }
    }`,
  },
  var: {
    opacity: 0.4,
    sizeRange: [1, 2.5],
    animation: "springDance",
    keyframes: `@keyframes springDance {
      0% { transform: translateY(-5vh) translateX(0) rotate(0deg) scale(0.5); opacity: 0; }
      10% { opacity: var(--op); transform: translateY(5vh) scale(1); }
      25% { transform: translateY(25vh) translateX(var(--drift)) rotate(90deg) scale(1.1); }
      50% { transform: translateY(50vh) translateX(calc(var(--drift) * -1)) rotate(180deg) scale(0.9); }
      75% { transform: translateY(75vh) translateX(var(--drift)) rotate(270deg) scale(1.05); }
      95% { opacity: var(--op); }
      100% { transform: translateY(105vh) translateX(0) rotate(360deg) scale(0.5); opacity: 0; }
    }`,
  },
  disco: {
    opacity: 0.55,
    sizeRange: [0.8, 3],
    animation: "discoFlash",
    keyframes: `@keyframes discoFlash {
      0% { transform: translateY(50vh) scale(0) rotate(0deg); opacity: 0; }
      10% { transform: translateY(var(--startY)) scale(1.5) rotate(90deg); opacity: var(--op); }
      20% { transform: translateY(var(--startY)) scale(0.5) rotate(180deg); opacity: 0.1; }
      30% { transform: translateY(var(--startY)) scale(1.2) rotate(270deg); opacity: var(--op); }
      50% { transform: translateY(var(--startY)) translateX(var(--drift)) scale(0.8) rotate(360deg); opacity: 0.15; }
      70% { transform: translateY(var(--startY)) translateX(calc(var(--drift) * -1)) scale(1.3) rotate(540deg); opacity: var(--op); }
      90% { opacity: var(--op); }
      100% { transform: translateY(var(--startY)) scale(0) rotate(720deg); opacity: 0; }
    }`,
  },
  oktoberfest: {
    opacity: 0.4,
    sizeRange: [1.5, 3],
    animation: "beerSway",
    keyframes: `@keyframes beerSway {
      0% { transform: translateY(-5vh) rotate(-20deg); opacity: 0; }
      10% { opacity: var(--op); }
      25% { transform: translateY(25vh) rotate(20deg) translateX(var(--drift)); }
      50% { transform: translateY(50vh) rotate(-15deg) translateX(calc(var(--drift) * -1)); }
      75% { transform: translateY(75vh) rotate(15deg) translateX(var(--drift)); }
      95% { opacity: var(--op); }
      100% { transform: translateY(105vh) rotate(-20deg); opacity: 0; }
    }`,
  },
  afterski: {
    opacity: 0.4,
    sizeRange: [1.2, 2.8],
    animation: "skiSlide",
    keyframes: `@keyframes skiSlide {
      0% { transform: translate(-10vw, -5vh) rotate(-30deg); opacity: 0; }
      10% { opacity: var(--op); }
      50% { transform: translate(50vw, 50vh) rotate(0deg); }
      90% { opacity: var(--op); }
      100% { transform: translate(110vw, 105vh) rotate(30deg); opacity: 0; }
    }`,
  },
  russetid: {
    opacity: 0.45,
    sizeRange: [1.3, 3],
    animation: "russeBounce",
    keyframes: `@keyframes russeBounce {
      0% { transform: translateY(110vh) scale(0.3); opacity: 0; }
      15% { opacity: var(--op); transform: translateY(80vh) scale(1.2); }
      30% { transform: translateY(60vh) scale(0.9) translateX(var(--drift)); }
      45% { transform: translateY(40vh) scale(1.3) translateX(calc(var(--drift) * -1)); }
      60% { transform: translateY(25vh) scale(0.8) translateX(var(--drift)); }
      80% { transform: translateY(10vh) scale(1.1); }
      95% { opacity: var(--op); }
      100% { transform: translateY(-10vh) scale(0.5); opacity: 0; }
    }`,
  },
  nyttarsaften: {
    opacity: 0.55,
    sizeRange: [1, 3.5],
    animation: "firework",
    keyframes: `@keyframes firework {
      0% { transform: translateY(100vh) scale(0.2); opacity: 0; }
      20% { transform: translateY(var(--startY)) scale(0.5); opacity: 0.3; }
      25% { transform: translateY(var(--startY)) scale(1.8); opacity: var(--op); }
      35% { transform: translateY(var(--startY)) translateX(var(--drift)) scale(1); opacity: var(--op); }
      60% { transform: translateY(calc(var(--startY) + 30vh)) translateX(calc(var(--drift) * 1.5)) scale(0.6); opacity: 0.2; }
      100% { transform: translateY(110vh) scale(0.1); opacity: 0; }
    }`,
  },
  pirat: {
    opacity: 0.4,
    sizeRange: [1.5, 3],
    animation: "piratRock",
    keyframes: `@keyframes piratRock {
      0% { transform: translateY(-5vh) rotate(-30deg) scale(0.5); opacity: 0; }
      10% { opacity: var(--op); transform: scale(1); }
      25% { transform: translateY(25vh) rotate(15deg) translateX(var(--drift)); }
      50% { transform: translateY(50vh) rotate(-20deg) translateX(calc(var(--drift) * -1)); }
      75% { transform: translateY(75vh) rotate(10deg) translateX(var(--drift)); }
      95% { opacity: var(--op); }
      100% { transform: translateY(105vh) rotate(-30deg) scale(0.5); opacity: 0; }
    }`,
  },
  pride: {
    opacity: 0.45,
    sizeRange: [1, 3],
    animation: "prideRise",
    keyframes: `@keyframes prideRise {
      0% { transform: translateY(110vh) scale(0.3) rotate(0deg); opacity: 0; }
      10% { opacity: var(--op); transform: translateY(90vh) scale(1); }
      30% { transform: translateY(65vh) translateX(var(--drift)) rotate(120deg) scale(1.1); }
      50% { transform: translateY(45vh) translateX(calc(var(--drift) * -1)) rotate(240deg) scale(0.9); }
      70% { transform: translateY(25vh) translateX(var(--drift)) rotate(300deg) scale(1.05); }
      95% { opacity: var(--op); }
      100% { transform: translateY(-5vh) rotate(360deg) scale(0.3); opacity: 0; }
    }`,
  },
  festival: {
    opacity: 0.45,
    sizeRange: [1.3, 3.2],
    animation: "festivalPulse",
    keyframes: `@keyframes festivalPulse {
      0% { transform: translateY(var(--startY)) scale(0) rotate(0deg); opacity: 0; }
      10% { transform: translateY(var(--startY)) scale(1.5) rotate(20deg); opacity: var(--op); }
      20% { transform: translateY(var(--startY)) scale(0.8) rotate(-10deg); opacity: 0.2; }
      30% { transform: translateY(var(--startY)) scale(1.3) rotate(15deg); opacity: var(--op); }
      50% { transform: translateY(calc(var(--startY) - 20vh)) scale(1) rotate(180deg); opacity: var(--op); }
      75% { transform: translateY(calc(var(--startY) - 40vh)) translateX(var(--drift)) scale(0.7) rotate(270deg); opacity: 0.2; }
      100% { transform: translateY(calc(var(--startY) - 60vh)) scale(0.2) rotate(360deg); opacity: 0; }
    }`,
  },
  fantasy: {
    opacity: 0.4,
    sizeRange: [1.3, 3],
    animation: "magicOrbit",
    keyframes: `@keyframes magicOrbit {
      0% { transform: translateY(-5vh) scale(0.2) rotate(0deg); opacity: 0; }
      15% { opacity: var(--op); transform: translateY(10vh) scale(1.2) rotate(30deg); }
      40% { transform: translateY(35vh) translateX(var(--drift)) scale(0.9) rotate(120deg); }
      60% { transform: translateY(55vh) translateX(calc(var(--drift) * -1)) scale(1.1) rotate(240deg); }
      85% { opacity: var(--op); }
      100% { transform: translateY(105vh) scale(0.3) rotate(360deg); opacity: 0; }
    }`,
  },
  fotballvm: {
    opacity: 0.4,
    sizeRange: [1.2, 3],
    animation: "fotballKick",
    keyframes: `@keyframes fotballKick {
      0% { transform: translateY(110vh) scale(0.3) rotate(0deg); opacity: 0; }
      10% { opacity: var(--op); transform: translateY(85vh) scale(1) rotate(30deg); }
      30% { transform: translateY(55vh) translateX(var(--drift)) rotate(180deg) scale(1.2); }
      50% { transform: translateY(35vh) translateX(calc(var(--drift) * -0.5)) rotate(360deg) scale(0.9); }
      70% { transform: translateY(20vh) translateX(var(--drift)) rotate(540deg) scale(1.1); }
      90% { opacity: var(--op); }
      100% { transform: translateY(-5vh) rotate(720deg) scale(0.4); opacity: 0; }
    }`,
  },
};

const defaultAnim: ThemeAnimConfig = {
  opacity: 0.3,
  sizeRange: [1, 2],
  animation: "defaultFloat",
  keyframes: `@keyframes defaultFloat {
    0% { transform: translateY(-5vh); opacity: 0; }
    10% { opacity: var(--op); }
    90% { opacity: var(--op); }
    100% { transform: translateY(105vh); opacity: 0; }
  }`,
};

interface Props {
  /** Stopper bevegelsen, for eksempel mens hjulet går. */
  paused?: boolean;
}

const ThemeBackground: React.FC<Props> = ({ paused = false }) => {
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();
  const config = themeAnimations[theme.id] || defaultAnim;
  const images = themeImageMap[theme.id];
  // Halvveis gjennomsiktige figurer blir grumsete oppå landskapet.
  const opacity = Math.min(0.9, config.opacity * 1.9);

  const elements = useMemo(
    () =>
      Array.from({ length: images?.length ? COUNT : 0 }, (_, i) => {
        const [min, max] = config.sizeRange;
        return {
          Icon: images[i % images.length],
          // Jevnt fordelt bortover, med litt tilfeldig forskyvning.
          left: ((i + Math.random()) / COUNT) * 100,
          duration: 12 + Math.random() * 14,
          delay: Math.random() * -26,
          size: (min + Math.random() * (max - min)) * 24,
          startY: `${10 + Math.random() * 70}vh`,
          drift: `${(Math.random() - 0.5) * 6}vh`,
        };
      }),
    [config, images],
  );

  if (!elements.length) return null;

  return (
    <div
      className="fixed inset-0 overflow-hidden pointer-events-none"
      style={{ zIndex: 0, contain: "strict" }}
      aria-hidden="true"
      data-testid="temabakgrunn"
    >
      {elements.map(({ Icon, left, duration, delay, size, startY, drift }, i) => (
        <span
          key={`${theme.id}-${i}`}
          className="absolute top-0 select-none [&>svg]:block [&>svg]:w-full [&>svg]:h-auto"
          style={{
            left: `${left}%`,
            // size er px ved 1080 linjer og følger høyden på skjermen.
            width: `max(${Math.round(size * 0.7)}px, ${(size / 10.8).toFixed(2)}vh)`,
            ["--drift" as string]: drift,
            ["--startY" as string]: startY,
            ["--op" as string]: String(opacity),
            ...(reducedMotion
              ? { transform: `translateY(${startY})`, opacity }
              : {
                  animation: `${config.animation} ${duration}s ease-in-out ${delay}s infinite`,
                  animationPlayState: paused ? "paused" : "running",
                  willChange: "transform, opacity",
                }),
          }}
        >
          <Icon size={Math.round(size)} />
        </span>
      ))}
      {!reducedMotion && <style>{config.keyframes}</style>}
    </div>
  );
};

export default ThemeBackground;
