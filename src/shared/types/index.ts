export interface SceneState {
	imageUrl: string;
	title?: string;
}

export interface MusicState {
	videoId: string;
	isPlaying: boolean;
	title?: string;
	timestamp?: number;
	// Playback position anchor for late-joining sync:
	// current position (s) = isPlaying ? positionAtStart + (Date.now() - startedAt) / 1000 : positionAtStart
	positionAtStart?: number;
	startedAt?: number;
}

export interface HistoryItem {
	name: string;
	value: string;
}

export interface SfxState {
	url: string;
	timestamp: number;
	name?: string;
}
