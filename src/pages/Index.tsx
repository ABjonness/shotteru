import GameScreen from "@/components/game/GameScreen";
import { JoinQr } from "@/components/room/QrCards";
import RoomSection from "@/components/settings/RoomSection";
import { ThemeProvider, useTheme } from "@/components/ThemeProvider";
import { useGame } from "@/hooks/useGame";
import { useRoom } from "@/hooks/useRoom";
import { useSound } from "@/hooks/useSound";

const Game: React.FC = () => {
  const game = useGame();
  const sound = useSound();
  const { theme, selectedTeam } = useTheme();
  const room = useRoom({
    state: game.state,
    muted: sound.muted,
    setMuted: sound.setMuted,
    themeId: theme.id,
    teamId: selectedTeam?.id,
    addGuest: (name) => {
      const { added, rejected } = game.addNames(name);
      return { ok: added.length > 0, reason: rejected[0]?.reason };
    },
    setPaused: game.setPaused,
    start: game.start,
    stop: game.stop,
    spinNow: game.spinNow,
  });

  return (
    <GameScreen
      game={game}
      sound={sound}
      joinCard={
        <JoinQr row url={room.joinUrl} code={room.code} status={room.status} size="calc(var(--u) * 13.5)" className="s-blimedkort" />
      }
      roomSection={<RoomSection room={room} />}
    />
  );
};

const Index: React.FC = () => (
  <ThemeProvider>
    <Game />
  </ThemeProvider>
);

export default Index;
