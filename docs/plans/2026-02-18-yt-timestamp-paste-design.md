# Paste YouTube Timestamp — Design

## Overview

An Obsidian plugin that automatically transforms pasted YouTube links containing timestamps into formatted markdown links. For example, pasting `https://youtu.be/XwPdOJekh38?t=1355` produces `[22:35](https://youtu.be/XwPdOJekh38?t=1355)`.

## Plugin Identity

- **Name:** Paste YouTube Timestamp
- **ID:** `paste-youtube-timestamp`
- **Min Obsidian version:** 0.15.0

## Core Logic

### URL Detection

Match pasted text against YouTube URL patterns:

- `youtu.be/<id>?t=<seconds>`
- `youtube.com/watch?v=<id>&t=<seconds>` (with or without `www.`)
- The `t=` parameter can appear anywhere in the query string

Only activate when the entire pasted text is a single YouTube URL with a `t=` parameter. If the paste contains multiple lines, other text, or a YouTube URL without `t=`, do nothing.

### Timestamp Formatting

Convert the `t=` seconds value to human-readable format:

- Under 1 hour: `M:SS` (e.g., `22:35`)
- 1 hour+: `H:MM:SS` (e.g., `1:01:01`)

### Output

Insert `[<formatted time>](<original URL>)` at the cursor position, replacing any selected text.

### Event Flow

1. User pastes text
2. `editor-paste` fires
3. Read plain text from clipboard event
4. Test against YouTube URL regex
5. If no match or no `t=` param — do nothing (normal paste)
6. If match — `evt.preventDefault()`, extract seconds, format time, insert markdown link via `editor.replaceSelection()`

## Approach

Use Obsidian's `editor-paste` event via `this.registerEvent(this.app.workspace.on('editor-paste', ...))`. This is idiomatic, auto-cleans up on unload, and provides direct editor access.

## Project Structure

Minimal changes to the template:

- **`src/main.ts`** — Strip sample code. Add paste event handler, URL parser, timestamp formatter.
- **`src/settings.ts`** — Remove (no settings in v1).
- **`manifest.json`** — Update ID, name, description, author.
- **`styles.css`** — Leave empty.

## Future Considerations (not in v1)

- Configurable output format
- Optional video title fetching
- Settings UI for format customization
