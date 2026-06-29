import { execSync } from "child_process";
import { existsSync, readFileSync } from "fs";

// Build, then cut a GitHub release from local using the gh CLI.
// Version is read from manifest.json (kept in sync by `npm version`).

const { version } = JSON.parse(readFileSync("manifest.json", "utf8"));
const artifacts = ["main.js", "manifest.json", "styles.css"];

console.log(`Building plugin for v${version}...`);
execSync("npm run build", { stdio: "inherit" });

for (const file of artifacts) {
  if (!existsSync(file)) {
    console.error(`Missing artifact: ${file}. Aborting.`);
    process.exit(1);
  }
}

console.log(`Creating GitHub release ${version}...`);
execSync(
  `gh release create ${version} --title "${version}" --generate-notes ${artifacts.join(" ")}`,
  { stdio: "inherit" },
);

console.log(`Done. Released v${version}.`);
