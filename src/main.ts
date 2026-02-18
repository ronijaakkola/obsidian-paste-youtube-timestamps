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
