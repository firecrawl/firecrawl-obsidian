import { App, PluginSettingTab, Setting } from "obsidian";
import type FirecrawlPlugin from "../main";

export interface FirecrawlSettings {
  apiKey: string;
  baseUrl: string;
  defaultFormats: string[];
  notePath: string;
  searchLimit: number;
}

export const DEFAULT_SETTINGS: FirecrawlSettings = {
  apiKey: "",
  baseUrl: "https://api.firecrawl.dev",
  defaultFormats: ["markdown"],
  notePath: "Firecrawl",
  searchLimit: 5,
};

export class FirecrawlSettingTab extends PluginSettingTab {
  private readonly plugin: FirecrawlPlugin;

  constructor(app: App, plugin: FirecrawlPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName("API key")
      .setDesc(
        "Your Firecrawl API key. Stored in this vault's data.json in plain text. Create one at firecrawl.dev.",
      )
      .addText((text) => {
        text
          .setPlaceholder("fc-...")
          .setValue(this.plugin.settings.apiKey)
          .onChange(async (value) => {
            this.plugin.settings.apiKey = value.trim();
            await this.plugin.saveSettings();
          });
        text.inputEl.type = "password";
        text.inputEl.style.width = "100%";
      });

    new Setting(containerEl)
      .setName("API base URL")
      .setDesc("Change this only if you self-host Firecrawl.")
      .addText((text) =>
        text
          .setPlaceholder(DEFAULT_SETTINGS.baseUrl)
          .setValue(this.plugin.settings.baseUrl)
          .onChange(async (value) => {
            this.plugin.settings.baseUrl =
              value.trim() || DEFAULT_SETTINGS.baseUrl;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName("Note folder")
      .setDesc("Vault folder where scraped and search notes are created.")
      .addText((text) =>
        text
          .setPlaceholder(DEFAULT_SETTINGS.notePath)
          .setValue(this.plugin.settings.notePath)
          .onChange(async (value) => {
            this.plugin.settings.notePath = value.trim();
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName("Search result limit")
      .setDesc("Maximum number of results returned by a search.")
      .addSlider((slider) =>
        slider
          .setLimits(1, 20, 1)
          .setValue(this.plugin.settings.searchLimit)
          .setDynamicTooltip()
          .onChange(async (value) => {
            this.plugin.settings.searchLimit = value;
            await this.plugin.saveSettings();
          }),
      );
  }
}
