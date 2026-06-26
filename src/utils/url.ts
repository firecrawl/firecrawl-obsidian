import { Editor } from "obsidian";

const URL_REGEX = /https?:\/\/[^\s<>()[\]"']+/i;

/**
 * Resolve a URL to scrape from the active editor. Prefers the current
 * selection, then a markdown link or bare URL on the cursor line.
 */
export function getUrlFromEditor(editor: Editor): string | null {
  const selection = editor.getSelection().trim();
  if (selection) {
    const fromSelection = selection.match(URL_REGEX);
    return fromSelection ? fromSelection[0] : null;
  }

  const line = editor.getLine(editor.getCursor().line);
  const fromLine = line.match(URL_REGEX);
  return fromLine ? fromLine[0] : null;
}
