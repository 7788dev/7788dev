import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderHero, renderStack, renderWork } from "./lib.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assets = path.join(root, "assets");
const files = new Map();

for (const theme of ["light", "dark"]) {
  files.set(`hero-${theme}.svg`, renderHero({ theme }));
  files.set(`hero-mobile-${theme}.svg`, renderHero({ mobile: true, theme }));
  for (const project of ["panda", "loopdeck", "viagra"]) {
    files.set(`work-${project}-${theme}.svg`, renderWork(project, { theme }));
    files.set(
      `work-${project}-mobile-${theme}.svg`,
      renderWork(project, { mobile: true, theme }),
    );
  }
  files.set(`stack-${theme}.svg`, renderStack({ theme }));
  files.set(`stack-mobile-${theme}.svg`, renderStack({ mobile: true, theme }));
}

await fs.mkdir(assets, { recursive: true });

for (const [name, svg] of files) {
  await fs.writeFile(path.join(assets, name), svg, "utf8");
  console.log(`wrote assets/${name}`);
}
