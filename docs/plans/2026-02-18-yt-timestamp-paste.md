# Paste YouTube Timestamp — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build an Obsidian plugin that transforms pasted YouTube URLs with timestamps into markdown links like `[22:35](https://youtu.be/XwPdOJekh38?t=1355)`.

**Architecture:** Intercept paste events via Obsidian's `editor-paste` workspace event. Extract timestamp from YouTube URLs using regex, format seconds into `M:SS` or `H:MM:SS`, and insert a markdown link. Pure logic (URL parsing, time formatting) lives in a separate module for testability.

**Tech Stack:** TypeScript, Obsidian Plugin API, esbuild, vitest (testing)

---

### Task 1: Set up test infrastructure

**Files:**
- Modify: `package.json` (add vitest dev dependency and test script)
- Create: `vitest.config.ts`

**Step 1: Install vitest**

Run: `npm install --save-dev vitest`

**Step 2: Add test script to `package.json`**

Add to the `"scripts"` section:
```json
"test": "vitest run",
"test:watch": "vitest"
```

**Step 3: Create vitest config**

Create `vitest.config.ts`:
```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		include: ["src/**/*.test.ts"],
	},
});
```

**Step 4: Verify test runner works**

Run: `npx vitest run`
Expected: "No test files found" (no error)

**Step 5: Commit**

```bash
git add package.json package-lock.json vitest.config.ts
git commit -m "chore: add vitest test infrastructure"
```

---

### Task 2: Implement timestamp formatting (TDD)

**Files:**
- Create: `src/timestamp.ts`
- Create: `src/timestamp.test.ts`

**Step 1: Write the failing tests**

Create `src/timestamp.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { formatSeconds } from "./timestamp";

describe("formatSeconds", () => {
	it("formats seconds under a minute", () => {
		expect(formatSeconds(5)).toBe("0:05");
		expect(formatSeconds(0)).toBe("0:00");
		expect(formatSeconds(59)).toBe("0:59");
	});

	it("formats minutes and seconds", () => {
		expect(formatSeconds(60)).toBe("1:00");
		expect(formatSeconds(61)).toBe("1:01");
		expect(formatSeconds(1355)).toBe("22:35");
		expect(formatSeconds(599)).toBe("9:59");
	});

	it("formats hours, minutes, and seconds", () => {
		expect(formatSeconds(3600)).toBe("1:00:00");
		expect(formatSeconds(3661)).toBe("1:01:01");
		expect(formatSeconds(7384)).toBe("2:03:04");
		expect(formatSeconds(36000)).toBe("10:00:00");
	});
});
```

**Step 2: Run tests to verify they fail**

Run: `npx vitest run`
Expected: FAIL — module `./timestamp` not found

**Step 3: Write the implementation**

Create `src/timestamp.ts`:
```ts
export function formatSeconds(totalSeconds: number): string {
	const hours = Math.floor(totalSeconds / 3600);
	const minutes = Math.floor((totalSeconds % 3600) / 60);
	const seconds = totalSeconds % 60;

	const paddedSeconds = seconds.toString().padStart(2, "0");

	if (hours > 0) {
		const paddedMinutes = minutes.toString().padStart(2, "0");
		return `${hours}:${paddedMinutes}:${paddedSeconds}`;
	}

	return `${minutes}:${paddedSeconds}`;
}
```

**Step 4: Run tests to verify they pass**

Run: `npx vitest run`
Expected: All tests PASS

**Step 5: Commit**

```bash
git add src/timestamp.ts src/timestamp.test.ts
git commit -m "feat: add timestamp formatting utility"
```

---

### Task 3: Implement YouTube URL parsing (TDD)

**Files:**
- Create: `src/youtube.ts`
- Create: `src/youtube.test.ts`

**Step 1: Write the failing tests**

Create `src/youtube.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { extractTimestamp } from "./youtube";

describe("extractTimestamp", () => {
	it("returns null for non-YouTube URLs", () => {
		expect(extractTimestamp("https://example.com")).toBeNull();
		expect(extractTimestamp("not a url")).toBeNull();
		expect(extractTimestamp("")).toBeNull();
	});

	it("returns null for YouTube URLs without timestamp", () => {
		expect(extractTimestamp("https://youtu.be/XwPdOJekh38")).toBeNull();
		expect(extractTimestamp("https://www.youtube.com/watch?v=XwPdOJekh38")).toBeNull();
	});

	it("extracts timestamp from youtu.be short links", () => {
		expect(extractTimestamp("https://youtu.be/XwPdOJekh38?t=1355")).toBe(1355);
	});

	it("extracts timestamp from youtube.com links", () => {
		expect(extractTimestamp("https://www.youtube.com/watch?v=XwPdOJekh38&t=1355")).toBe(1355);
		expect(extractTimestamp("https://youtube.com/watch?v=XwPdOJekh38&t=1355")).toBe(1355);
	});

	it("handles t= in different positions in query string", () => {
		expect(extractTimestamp("https://www.youtube.com/watch?t=100&v=XwPdOJekh38")).toBe(100);
	});

	it("returns null for multi-line or padded input", () => {
		expect(extractTimestamp("https://youtu.be/XwPdOJekh38?t=1355\nextra")).toBeNull();
		expect(extractTimestamp("text https://youtu.be/XwPdOJekh38?t=1355")).toBeNull();
	});

	it("handles http and https", () => {
		expect(extractTimestamp("http://youtu.be/XwPdOJekh38?t=60")).toBe(60);
	});
});
```

**Step 2: Run tests to verify they fail**

Run: `npx vitest run`
Expected: FAIL — module `./youtube` not found

**Step 3: Write the implementation**

Create `src/youtube.ts`:
```ts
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
```

**Step 4: Run tests to verify they pass**

Run: `npx vitest run`
Expected: All tests PASS

**Step 5: Commit**

```bash
git add src/youtube.ts src/youtube.test.ts
git commit -m "feat: add YouTube URL timestamp extraction"
```

---

### Task 4: Wire up the paste event handler

**Files:**
- Modify: `src/main.ts` (replace all sample code)
- Delete: `src/settings.ts` (not needed in v1)

**Step 1: Rewrite `src/main.ts`**

Replace the entire contents of `src/main.ts` with:
```ts
import { Editor, Plugin } from "obsidian";
import { extractTimestamp } from "./youtube";
import { formatSeconds } from "./timestamp";

export default class PasteYouTubeTimestampPlugin extends Plugin {
	async onload() {
		this.registerEvent(
			this.app.workspace.on("editor-paste", (evt: ClipboardEvent, editor: Editor) => {
				const text = evt.clipboardData?.getData("text/plain");
				if (!text) return;

				const seconds = extractTimestamp(text);
				if (seconds === null) return;

				evt.preventDefault();
				const formatted = formatSeconds(seconds);
				const link = `[${formatted}](${text.trim()})`;
				editor.replaceSelection(link);
			})
		);
	}
}
```

**Step 2: Delete `src/settings.ts`**

Run: `rm src/settings.ts`

**Step 3: Verify it compiles**

Run: `npm run build`
Expected: Build succeeds with no TypeScript errors

**Step 4: Run lint**

Run: `npm run lint`
Expected: No lint errors

**Step 5: Run all tests**

Run: `npx vitest run`
Expected: All tests PASS

**Step 6: Commit**

```bash
git add src/main.ts
git rm src/settings.ts
git commit -m "feat: implement paste event handler for YouTube timestamps"
```

---

### Task 5: Update manifest and package metadata

**Files:**
- Modify: `manifest.json`
- Modify: `package.json`

**Step 1: Update `manifest.json`**

Replace contents with:
```json
{
	"id": "paste-youtube-timestamp",
	"name": "Paste YouTube Timestamp",
	"version": "1.0.0",
	"minAppVersion": "0.15.0",
	"description": "Automatically transforms pasted YouTube links with timestamps into formatted markdown links.",
	"author": "Roni Jaakkola",
	"isDesktopOnly": false
}
```

**Step 2: Update `package.json` name and description**

Change the `"name"` to `"obsidian-paste-youtube-timestamp"` and `"description"` to `"Obsidian plugin that transforms pasted YouTube links with timestamps into formatted markdown links"`.

**Step 3: Verify build still works**

Run: `npm run build`
Expected: Build succeeds

**Step 4: Commit**

```bash
git add manifest.json package.json
git commit -m "chore: update manifest and package metadata"
```

---

### Task 6: Final verification

**Step 1: Run full build**

Run: `npm run build`
Expected: Clean build, no errors

**Step 2: Run all tests**

Run: `npx vitest run`
Expected: All tests pass

**Step 3: Run lint**

Run: `npm run lint`
Expected: No errors
