import GMConsoleScreen from "@/features/gm/GMConsoleScreen";
import { SessionProvider } from "@/shared/context/SessionContext";

export default function GMPage() {
	return (
		<SessionProvider>
			<GMConsoleScreen />
		</SessionProvider>
	);
}
