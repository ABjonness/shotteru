import GameScreen from "@/components/game/GameScreen";
import { ThemeProvider } from "@/components/ThemeProvider";
import { useGame } from "@/hooks/useGame";
import { useSound } from "@/hooks/useSound";

const Game: React.FC = () => {
  const game = useGame();
  const sound = useSound();
  return <GameScreen game={game} sound={sound} />;
};

const Index: React.FC = () => (
  <ThemeProvider>
    <Game />
  </ThemeProvider>
);

export default Index;
