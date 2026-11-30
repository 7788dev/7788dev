import fs from "node:fs/promises";

const slugs = [
  "typescript",
  "go",
  "kotlin",
  "python",
  "php",
  "react",
  "nextdotjs",
  "vuedotjs",
  "tailwindcss",
  "nodedotjs",
  "cloudflare",
  "sqlite",
];

const icons = {};

for (const slug of slugs) {
  const response = await fetch(`https://cdn.simpleicons.org/${slug}/000000`);
  if (!response.ok) throw new Error(`${slug}: ${response.status}`);
  const svg = await response.text();
  const match = svg.match(/<path\s+d="([^"]+)"/s);
  if (!match) throw new Error(`${slug}: icon path not found`);
  icons[slug] = match[1];
}

await fs.writeFile(
  new URL("./icons.json", import.meta.url),
  `${JSON.stringify(icons, null, 2)}\n`,
  "utf8",
);

console.log(`Saved ${Object.keys(icons).length} icons.`);
