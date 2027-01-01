import { memo } from "react";
import { SCENE, themeScenes } from "@/lib/themeScenes";

interface Props {
  themeId: string;
  className: string;
}

/** Landskapet til temaet. Ligger stille bak alt annet, så det koster ingenting mens hjulet går. */
const ThemeScene = ({ themeId, className }: Props) => {
  const scene = themeScenes[themeId];
  if (!scene) return null;
  return (
    <div className={className} aria-hidden="true" data-testid="temascene">
      <svg viewBox={`0 0 ${SCENE.width} ${SCENE.height}`} preserveAspectRatio="xMidYMax slice" focusable="false">
        {scene}
      </svg>
    </div>
  );
};

export default memo(ThemeScene);
