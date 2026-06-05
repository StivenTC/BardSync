"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import _ReactPlayer from "react-player";

import styles from "./MusicPlayer.module.scss";

// react-player v3 forwards a ref to the underlying HTMLVideoElement and uses
// native media events, so we drive seeking via element.currentTime.
const ReactPlayer = _ReactPlayer as unknown as React.ForwardRefExoticComponent<
	{
		src: string;
		playing: boolean;
		volume: number;
		width: string;
		height: string;
		controls: boolean;
		loop: boolean;
		onCanPlay?: () => void;
		onTimeUpdate?: () => void;
		onError?: (e: unknown) => void;
	} & React.RefAttributes<HTMLVideoElement>
>;

interface MusicPlayerProps {
	videoId: string;
	playing: boolean;
	volume: number;
	// Position-sync anchor (optional). When provided, the player seeks to the
	// shared position and continuously corrects drift.
	positionAtStart?: number;
	startedAt?: number;
	// Reports the player's current playback position (s). Used by the GM to
	// publish an accurate anchor when pausing/updating.
	onProgress?: (currentTime: number) => void;
}

// How far off (s) the local position can drift before we force a re-seek.
const DRIFT_THRESHOLD = 1.5;

function computeTargetPosition(
	positionAtStart: number | undefined,
	startedAt: number | undefined,
	playing: boolean,
): number | null {
	if (positionAtStart == null) return null;
	if (!playing || startedAt == null) return positionAtStart;
	return positionAtStart + (Date.now() - startedAt) / 1000;
}

export default function MusicPlayer({
	videoId,
	playing,
	volume,
	positionAtStart,
	startedAt,
	onProgress,
}: MusicPlayerProps) {
	const url = videoId ? `https://www.youtube.com/watch?v=${videoId}` : "";

	const videoRef = useRef<HTMLVideoElement | null>(null);

	// Whether this component follows a shared anchor (player) or is the source of
	// truth (GM). Followers stay muted until the initial seek lands, so the user
	// never hears the track jump from 0 to the synced position.
	const isFollower = positionAtStart != null;

	// Gate audio until the first seek completes (followers only).
	const [isSynced, setIsSynced] = useState(!isFollower);
	const normalizedVolume = isSynced ? volume / 100 : 0;

	const onProgressRef = useRef(onProgress);
	useEffect(() => {
		onProgressRef.current = onProgress;
	}, [onProgress]);

	// Seek to the shared position whenever the anchor changes (e.g. on join,
	// or when the GM plays/pauses/loads a track).
	const seekToTarget = useCallback(() => {
		const el = videoRef.current;
		if (!el) return;
		const target = computeTargetPosition(positionAtStart, startedAt, playing);
		if (target == null || Number.isNaN(el.duration)) return;
		if (Math.abs(el.currentTime - target) > DRIFT_THRESHOLD) {
			el.currentTime = target;
		}
		// First successful seek: it is now safe to unmute.
		setIsSynced(true);
	}, [positionAtStart, startedAt, playing]);

	useEffect(() => {
		seekToTarget();
	}, [seekToTarget]);

	// Safety net: never leave a follower muted forever if the seek can't be
	// evaluated (e.g. duration never resolves). Unmute after a short grace period.
	useEffect(() => {
		if (isSynced) return;
		const id = setTimeout(() => setIsSynced(true), 3000);
		return () => clearTimeout(id);
	}, [isSynced]);

	// Periodic drift correction while playing (followers re-seek to the anchor).
	useEffect(() => {
		if (!playing) return;
		const id = setInterval(seekToTarget, 5000);
		return () => clearInterval(id);
	}, [playing, seekToTarget]);

	// Report playback position frequently via the native timeupdate event, so the
	// GM always has a fresh position to anchor on when pausing.
	const handleTimeUpdate = () => {
		const el = videoRef.current;
		if (el) onProgressRef.current?.(el.currentTime);
	};

	if (!videoId) {
		return <div className={styles.waitingMessage}>Waiting for music...</div>;
	}

	return (
		<div className={styles.hiddenPlayer}>
			<ReactPlayer
				key={videoId}
				ref={videoRef}
				src={url}
				playing={playing}
				volume={normalizedVolume}
				width="1"
				height="1"
				controls={false}
				loop={true}
				onCanPlay={seekToTarget}
				onTimeUpdate={handleTimeUpdate}
				onError={(e: unknown) => console.error("MusicPlayer Error:", e)}
			/>
		</div>
	);
}
