# Releasing

Manual, local releases. No CI required. You need the [`gh` CLI](https://cli.github.com) authenticated once with `gh auth login` (uses your own GitHub login, no token to manage).

## Cut a release in 3 steps

```bash
# 1. Bump the version. Use patch | minor | major.
#    This updates package.json, manifest.json, and versions.json,
#    then commits and creates a git tag.
npm version patch

# 2. Push the commit and tag.
git push --follow-tags

# 3. Build and publish the GitHub release with the plugin artifacts.
npm run release
```

That's it. `npm run release` builds `main.js`, then attaches `main.js`, `manifest.json`, and `styles.css` to a release tagged with the current version.

## Notes

- The release tag must match the `version` in `manifest.json`. `npm version` keeps `package.json`, `manifest.json`, and `versions.json` in sync, so this just works.
- Obsidian requires exactly these three files on the release: `main.js`, `manifest.json`, `styles.css`.
- First release only: set the correct `minAppVersion` in `manifest.json` before bumping.

## If you prefer the GitHub web UI

1. `npm run build`
2. On GitHub: Releases > Draft a new release > create a tag matching `manifest.json` version.
3. Upload `main.js`, `manifest.json`, `styles.css`. Publish.
