import { App, Modal, Setting } from "obsidian";

export interface PromptModalOptions {
  title: string;
  placeholder: string;
  cta: string;
  initialValue?: string;
  onSubmit: (value: string) => void;
}

/**
 * A single-input modal used to capture a URL or a search query.
 * Submits on the CTA button or when the user presses Enter.
 */
export class PromptModal extends Modal {
  private value: string;
  private readonly options: PromptModalOptions;

  constructor(app: App, options: PromptModalOptions) {
    super(app);
    this.options = options;
    this.value = options.initialValue ?? "";
  }

  onOpen(): void {
    const { contentEl } = this;
    contentEl.createEl("h2", { text: this.options.title });

    new Setting(contentEl).addText((text) => {
      text
        .setPlaceholder(this.options.placeholder)
        .setValue(this.value)
        .onChange((value) => (this.value = value));
      text.inputEl.style.width = "100%";
      text.inputEl.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          this.submit();
        }
      });
      window.setTimeout(() => text.inputEl.focus(), 0);
    });

    new Setting(contentEl).addButton((button) =>
      button
        .setButtonText(this.options.cta)
        .setCta()
        .onClick(() => this.submit()),
    );
  }

  private submit(): void {
    const trimmed = this.value.trim();
    if (!trimmed) {
      return;
    }
    this.close();
    this.options.onSubmit(trimmed);
  }

  onClose(): void {
    this.contentEl.empty();
  }
}
