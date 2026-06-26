import { Notice } from "obsidian";
import type FirecrawlPlugin from "../../main";
import type { SearchResultItem } from "../firecrawl-client";
import { PromptModal } from "../modals/prompt-modal";
import { buildFrontmatter, createNote } from "../utils/notes";

export function registerSearchToNote(plugin: FirecrawlPlugin): void {
  plugin.addCommand({
    id: "search-to-note",
    name: "Firecrawl search to note",
    callback: () => {
      new PromptModal(plugin.app, {
        title: "Firecrawl search to note",
        placeholder: "Search the web...",
        cta: "Search",
        onSubmit: (query) => void searchToNote(plugin, query),
      }).open();
    },
  });
}

function renderResults(query: string, results: SearchResultItem[]): string {
  const items = results
    .map((result) => {
      const title = result.title || result.url;
      const lines = [`- [${title}](${result.url})`];
      if (result.description) {
        lines.push(`  ${result.description}`);
      }
      return lines.join("\n");
    })
    .join("\n");
  return `# Search: ${query}\n\n${items || "_No results found._"}\n`;
}

async function searchToNote(
  plugin: FirecrawlPlugin,
  query: string,
): Promise<void> {
  const progress = new Notice("Firecrawl: searching...", 0);
  try {
    const results = await plugin.client.search(
      query,
      plugin.settings.searchLimit,
    );
    const frontmatter = buildFrontmatter({
      query,
      searched: new Date().toISOString(),
    });
    const body = renderResults(query, results);
    const file = await createNote(
      plugin.app,
      plugin.settings.notePath,
      `Search - ${query}`,
      `${frontmatter}${body}`,
    );
    await plugin.app.workspace.getLeaf(true).openFile(file);
    progress.hide();
    new Notice(`Firecrawl: ${results.length} result(s) saved.`);
  } catch (error) {
    progress.hide();
    new Notice(`Firecrawl: ${(error as Error).message}`);
  }
}
