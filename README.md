# Firecrawl for Obsidian

Scrape, search, and extract web content into your Obsidian vault as clean markdown, powered by [Firecrawl](https://www.firecrawl.dev).

## Features

- **Scrape URL to new note**: turn any web page into a markdown note with source metadata in the frontmatter.
- **Scrape URL at cursor and insert**: scrape the URL in your selection or current line and insert the markdown inline.
- **Firecrawl search to note**: run a web search and save the results as a linked list note.

All network requests use Obsidian's `requestUrl`, so the plugin works on desktop and mobile without a proxy.

## Setup

1. Install the plugin (see Development below until it is in the community store).
2. Open **Settings -> Firecrawl**.
3. Paste your Firecrawl API key. Get one at [firecrawl.dev](https://www.firecrawl.dev).
4. Optionally set the note folder, search limit, and base URL (only change the base URL if you self-host Firecrawl).

> Your API key is stored in this vault's `data.json` in plain text, the same as other Obsidian plugins. Do not sync `data.json` to untrusted locations.

## Usage

Open the command palette and run any of:

- `Firecrawl: Scrape URL to new note`
- `Firecrawl: Scrape URL at cursor and insert`
- `Firecrawl: Firecrawl search to note`

## Development

```bash
npm install
npm run dev      # watch build, emits main.js
```

To test in Obsidian, clone this repo into `<your-vault>/.obsidian/plugins/firecrawl/`, run the dev build, then enable the plugin under Community plugins. Use a dedicated development vault, never your main one.

```bash
npm run build    # typecheck + production build
```

## Release

Releases are cut manually from local in three steps:

```bash
npm version patch       # bumps package.json, manifest.json, versions.json + tags
git push --follow-tags
npm run release         # builds and publishes the GitHub release via the gh CLI
```

See [RELEASING.md](RELEASING.md) for details (and a web-UI alternative).

## License

MIT
