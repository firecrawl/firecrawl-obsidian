import { Notice } from "obsidian";
import type FirecrawlPlugin from "../../main";
import { PromptModal } from "../modals/prompt-modal";
import { buildFrontmatter, createNote } from "../utils/notes";

export function registerScrapeToNote(plugin: FirecrawlPlugin): void {
  plugin.addCommand({
    id: "scrape-url-to-note",
    name: "Scrape URL to new note",
    callback: () => {
      new PromptModal(plugin.app, {
        title: "Scrape URL to new note",
        placeholder: "https://example.com",
        cta: "Scrape",
        onSubmit: (url) => void scrapeToNote(plugin, url),
      }).open();
    },
  });
}

async function scrapeToNote(
  plugin: FirecrawlPlugin,
  url: string,
): Promise<void> {
  const progress = new Notice("Firecrawl: scraping...", 0);
  try {
    const result = await plugin.client.scrape(
      url,
      plugin.settings.defaultFormats,
    );
    const title = result.title || result.sourceURL;
    const frontmatter = buildFrontmatter({
      source: result.sourceURL,
      title: result.title,
      scraped: new Date().toISOString(),
    });
    const file = await createNote(
      plugin.app,
      plugin.settings.notePath,
      title,
      `${frontmatter}${result.markdown}\n`,
    );
    await plugin.app.workspace.getLeaf(true).openFile(file);
    progress.hide();
    new Notice("Firecrawl: note created.");
  } catch (error) {
    progress.hide();
    new Notice(`Firecrawl: ${(error as Error).message}`);
  }
}
