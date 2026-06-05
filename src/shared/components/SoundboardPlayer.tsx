import { onValue, ref } from "firebase/database";
import { useEffect, useRef } from "react";
import { db } from "@/shared/lib/firebase";
import type { SfxState } from "@/shared/types";

interface SoundboardPlayerProps {
	volume?: number; // 0-100
}

export default function SoundboardPlayer({
	volume = 50,
}: SoundboardPlayerProps) {
	// Initialize with mount time so any SFX fired before the user joined is ignored
	const lastPlayedRef = useRef<number>(Date.now());

	const volumeRef = useRef(volume);

	useEffect(() => {
		volumeRef.current = volume;
	}, [volume]);

	useEffect(() => {
		const sfxRef = ref(db, "session/current/sfx");

		const unsubscribe = onValue(sfxRef, (snapshot) => {
			const data = snapshot.val() as SfxState;

			if (data?.url && data.timestamp) {
				// Only play if the timestamp is newer than the last played timestamp
				// and reasonably recent (e.g., within the last 10 seconds)
				const now = Date.now();
				const isNew = data.timestamp > lastPlayedRef.current;
				const isRecent = now - data.timestamp < 10000;

				if (isNew && isRecent) {
					lastPlayedRef.current = data.timestamp;

					// Create a new Audio instance for each sound (Polyphony)
					// This prevents "play() request was interrupted" errors and allows overlapping sounds
					const audio = new Audio(data.url);
					audio.volume = volumeRef.current / 100;
					audio.play().catch((e) => console.error("Error playing SFX:", e));
				} else if (isNew && !isRecent) {
					lastPlayedRef.current = data.timestamp;
				}
			}
		});

		return () => unsubscribe();
	}, []); // Empty dependency array - only subscribe once

	return null; // Invisible component
}
