import { App, normalizePath, TFile } from "obsidian";

const ILLEGAL_FILENAME_CHARS = /[\\/:*?"<>|#^[\]]/g;

export function sanitizeFileName(name: string): string {
  const cleaned = name
    .replace(ILLEGAL_FILENAME_CHARS, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100)
    .trim();
  return cleaned || "Untitled";
}

function escapeYamlValue(value: string): string {
  return `"${value.replace(/"/g, '\\"')}"`;
}

export function buildFrontmatter(
  fields: Record<string, string | undefined>,
): string {
  const lines = Object.entries(fields)
    .filter(([, value]) => value != null && value !== "")
    .map(([key, value]) => `${key}: ${escapeYamlValue(String(value))}`);
  if (!lines.length) {
    return "";
  }
  return `---\n${lines.join("\n")}\n---\n\n`;
}

/**
 * Create a markdown note under `folder`, creating the folder if needed and
 * de-duplicating the file name so an existing note is never overwritten.
 */
export async function createNote(
  app: App,
  folder: string,
  baseName: string,
  content: string,
): Promise<TFile> {
  const dir = normalizePath(folder || "");
  if (dir && dir !== "/" && !app.vault.getFolderByPath(dir)) {
    try {
      await app.vault.createFolder(dir);
    } catch (_e) {
      // Folder may have been created concurrently; ignore.
    }
  }

  const prefix = dir && dir !== "/" ? `${dir}/` : "";
  const safeName = sanitizeFileName(baseName);

  let candidate = normalizePath(`${prefix}${safeName}.md`);
  let counter = 1;
  while (app.vault.getAbstractFileByPath(candidate)) {
    candidate = normalizePath(`${prefix}${safeName} (${counter}).md`);
    counter += 1;
  }

  return app.vault.create(candidate, content);
}
