import { Plugin } from "obsidian";
import { registerScrapeAtCursor } from "./src/commands/scrape-at-cursor";
import { registerScrapeToNote } from "./src/commands/scrape-to-note";
import { registerSearchToNote } from "./src/commands/search-to-note";
import { FirecrawlClient } from "./src/firecrawl-client";
import {
  DEFAULT_SETTINGS,
  FirecrawlSettings,
  FirecrawlSettingTab,
} from "./src/settings";

export default class FirecrawlPlugin extends Plugin {
  settings!: FirecrawlSettings;
  client!: FirecrawlClient;

  async onload(): Promise<void> {
    await this.loadSettings();

    this.client = new FirecrawlClient(() => ({
      apiKey: this.settings.apiKey,
      baseUrl: this.settings.baseUrl,
    }));

    registerScrapeToNote(this);
    registerScrapeAtCursor(this);
    registerSearchToNote(this);

    this.addSettingTab(new FirecrawlSettingTab(this.app, this));
  }

  async loadSettings(): Promise<void> {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }
}
