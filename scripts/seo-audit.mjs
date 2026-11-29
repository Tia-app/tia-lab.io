import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const ignored = new Set([".git", "node_modules", ".github"]);
const htmlFiles = [];

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!ignored.has(entry.name)) await walk(path.join(dir, entry.name));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".html")) {
      htmlFiles.push(path.join(dir, entry.name));
    }
  }
}

function hasTag(source, pattern) {
  return pattern.test(source);
}

await walk(root);
const pages = htmlFiles.filter(file => path.relative(root, file).replaceAll("\\", "/") !== "404.html");
const issues = [];

for (const file of pages) {
  const source = await readFile(file, "utf8");
  const relative = path.relative(root, file).replaceAll("\\", "/");

  if (!hasTag(source, /<html\\b[^>]*\\blang\\s*=/i)) issues.push([relative, "missing html lang"]);
  if (!hasTag(source, /<title\\b[^>]*>\\s*[^<]+\\s*<\\/title>/i)) issues.push([relative, "missing or empty title"]);
  if (!hasTag(source, /<meta\\b[^>]*name=["']description["'][^>]*content=["'][^"']+["']/i)) issues.push([relative, "missing meta description"]);
  const canonical = source.match(/<link\\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i);
  if (!canonical || !/^https:\\/\\//i.test(canonical[1])) issues.push([relative, "missing absolute canonical URL"]);
}

console.log(`SEO audit: checked ${pages.length} HTML pages.`);
if (issues.length) {
  console.error(`Found ${issues.length} SEO issue(s):`);
  for (const [file, issue] of issues) console.error(`- ${file}: ${issue}`);
  process.exitCode = 1;
} else {
  console.log("All checked pages have a language, title, description, and absolute canonical URL.");
}
