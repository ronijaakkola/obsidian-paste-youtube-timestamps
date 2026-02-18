const YOUTUBE_PATTERNS = [
	/^https?:\/\/youtu\.be\/[\w-]+/,
	/^https?:\/\/(www\.)?youtube\.com\/watch\?/,
];

export function extractTimestamp(text: string): number | null {
	const trimmed = text.trim();

	if (trimmed.includes("\n") || trimmed.includes(" ")) {
		return null;
	}

	const isYouTube = YOUTUBE_PATTERNS.some((pattern) => pattern.test(trimmed));
	if (!isYouTube) {
		return null;
	}

	let url: URL;
	try {
		url = new URL(trimmed);
	} catch {
		return null;
	}

	const t = url.searchParams.get("t");
	if (t === null) {
		return null;
	}

	const seconds = parseInt(t, 10);
	if (isNaN(seconds)) {
		return null;
	}

	return seconds;
}
