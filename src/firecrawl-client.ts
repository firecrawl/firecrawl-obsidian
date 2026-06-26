import { requestUrl } from "obsidian";

export interface FirecrawlConfig {
  apiKey: string;
  baseUrl: string;
}

export interface ScrapeResult {
  markdown: string;
  title?: string;
  description?: string;
  sourceURL: string;
  metadata: Record<string, unknown>;
}

export interface SearchResultItem {
  url: string;
  title?: string;
  description?: string;
}

interface DocumentMetadata {
  title?: string;
  description?: string;
  sourceURL?: string;
  [key: string]: unknown;
}

interface FirecrawlDocument {
  markdown?: string;
  metadata?: DocumentMetadata;
}

interface ApiEnvelope<T> {
  success?: boolean;
  data?: T;
  error?: string;
}

/**
 * Minimal Firecrawl REST client built on Obsidian's `requestUrl`.
 *
 * `requestUrl` is used instead of `fetch` so the plugin works on mobile and
 * is not blocked by browser CORS. The config is read lazily on every call so
 * settings changes take effect without re-instantiating the client.
 */
export class FirecrawlClient {
  constructor(private readonly getConfig: () => FirecrawlConfig) {}

  async scrape(url: string, formats: string[]): Promise<ScrapeResult> {
    const trimmed = url.trim();
    if (!trimmed) {
      throw new Error("URL cannot be empty.");
    }
    const doc = await this.post<FirecrawlDocument>("/v2/scrape", {
      url: trimmed,
      formats: formats.length ? formats : ["markdown"],
    });
    const metadata = doc.metadata ?? {};
    if (!doc.markdown) {
      throw new Error("Firecrawl returned no markdown for this URL.");
    }
    return {
      markdown: doc.markdown,
      title: metadata.title,
      description: metadata.description,
      sourceURL: metadata.sourceURL ?? trimmed,
      metadata,
    };
  }

  async search(query: string, limit: number): Promise<SearchResultItem[]> {
    const trimmed = query.trim();
    if (!trimmed) {
      throw new Error("Search query cannot be empty.");
    }
    const data = await this.post<{ web?: SearchResultItem[] }>("/v2/search", {
      query: trimmed,
      limit: Math.max(1, limit),
    });
    return data.web ?? [];
  }

  private async post<T>(path: string, body: unknown): Promise<T> {
    const { apiKey, baseUrl } = this.getConfig();
    if (!apiKey) {
      throw new Error(
        "Missing API key. Add your Firecrawl API key in the plugin settings.",
      );
    }

    const url = `${baseUrl.replace(/\/+$/, "")}${path}`;
    const res = await requestUrl({
      url,
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      throw: false,
    });

    let envelope: ApiEnvelope<T> | undefined;
    try {
      envelope = res.json as ApiEnvelope<T>;
    } catch (_e) {
      envelope = undefined;
    }

    if (res.status >= 400) {
      const detail = envelope?.error ?? res.text ?? `HTTP ${res.status}`;
      throw new Error(`Firecrawl request failed (${res.status}): ${detail}`);
    }

    if (!envelope) {
      throw new Error("Firecrawl returned an unexpected (non-JSON) response.");
    }

    if (envelope.success === false) {
      throw new Error(`Firecrawl: ${envelope.error ?? "request failed."}`);
    }

    return (envelope.data ?? ({} as T)) as T;
  }
}
