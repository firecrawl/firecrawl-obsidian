import { Editor, Notice } from "obsidian";
import type FirecrawlPlugin from "../../main";
import { getUrlFromEditor } from "../utils/url";

export function registerScrapeAtCursor(plugin: FirecrawlPlugin): void {
  plugin.addCommand({
    id: "scrape-url-at-cursor",
    name: "Scrape URL at cursor and insert",
    editorCallback: (editor: Editor) => {
      const url = getUrlFromEditor(editor);
      if (!url) {
        new Notice("Firecrawl: no URL found in the selection or current line.");
        return;
      }
      void scrapeAtCursor(plugin, editor, url);
    },
  });
}

async function scrapeAtCursor(
  plugin: FirecrawlPlugin,
  editor: Editor,
  url: string,
): Promise<void> {
  const progress = new Notice("Firecrawl: scraping...", 0);
  try {
    const result = await plugin.client.scrape(
      url,
      plugin.settings.defaultFormats,
    );
    const heading = result.title ? `## ${result.title}\n\n` : "";
    const block = `\n${heading}${result.markdown}\n`;

    const cursor = editor.getCursor("to");
    const lineLength = editor.getLine(cursor.line).length;
    editor.replaceRange(block, { line: cursor.line, ch: lineLength });
    progress.hide();
    new Notice("Firecrawl: content inserted.");
  } catch (error) {
    progress.hide();
    new Notice(`Firecrawl: ${(error as Error).message}`);
  }
}
