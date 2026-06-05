import PlayerViewScreen from "@/features/player/PlayerViewScreen";
import { SessionProvider } from "@/shared/context/SessionContext";

export default function PlayerPage() {
	return (
		<SessionProvider>
			<PlayerViewScreen />
		</SessionProvider>
	);
}
