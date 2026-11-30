import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderOrbit } from "./lib.mjs";

const login = process.env.GH_LOGIN || "7788dev";
const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assets = path.join(root, "assets");

const query = `
  query ContributionOrbit($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              contributionLevel
            }
          }
        }
      }
    }
  }
`;

async function fromGraphql() {
  if (!token) throw new Error("No GitHub token available.");

  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
      "user-agent": "7788dev-profile-orbit",
    },
    body: JSON.stringify({ query, variables: { login } }),
  });

  if (!response.ok) throw new Error(`GraphQL HTTP ${response.status}`);
  const payload = await response.json();
  if (payload.errors?.length) {
    throw new Error(payload.errors.map((error) => error.message).join("; "));
  }

  const calendar = payload.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar?.weeks?.length) throw new Error("GraphQL returned no contribution calendar.");

  return {
    days: calendar.weeks.flatMap((week) =>
      week.contributionDays.map((day) => ({
        date: day.date,
        count: day.contributionCount,
        level: day.contributionLevel,
      })),
    ),
    source: "GraphQL",
  };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function fromPublicCalendar() {
  const response = await fetch(`https://github.com/users/${encodeURIComponent(login)}/contributions`, {
    headers: {
      "user-agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140 Safari/537.36",
    },
  });
  if (!response.ok) throw new Error(`Contribution page HTTP ${response.status}`);

  const html = await response.text();
  const days = [];
  const cellRegex = /<td[^>]*data-date="[^"]+"[^>]*>/g;

  for (const match of html.matchAll(cellRegex)) {
    const tag = match[0];
    const date = tag.match(/data-date="([^"]+)"/)?.[1];
    const id = tag.match(/id="([^"]+)"/)?.[1];
    const level = Number(tag.match(/data-level="([^"]+)"/)?.[1] ?? 0);
    if (!date || !id) continue;

    const tooltipRegex = new RegExp(
      `<tool-tip[^>]*for="${escapeRegex(id)}"[^>]*>([\\s\\S]*?)<\\/tool-tip>`,
    );
    const tooltip = html.match(tooltipRegex)?.[1]?.replace(/<[^>]+>/g, " ") ?? "";
    const countMatch = tooltip.match(/([\d,]+)\s+contributions?/i);
    const count = countMatch ? Number(countMatch[1].replaceAll(",", "")) : 0;
    days.push({ date, count, level });
  }

  if (days.length < 300) {
    throw new Error(`Public calendar returned only ${days.length} days.`);
  }

  return { days, source: "public HTML" };
}

async function loadCalendar() {
  try {
    return await fromPublicCalendar();
  } catch (publicError) {
    console.warn(`Public calendar unavailable: ${publicError.message}`);
    return fromGraphql();
  }
}

function currentDateInShanghai() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

const { days, source } = await loadCalendar();
await fs.mkdir(assets, { recursive: true });

let stats;
for (const theme of ["light", "dark"]) {
  const orbit = renderOrbit({
    days,
    updatedAt: currentDateInShanghai(),
    theme,
  });
  stats = orbit.stats;
  await Promise.all([
    fs.writeFile(path.join(assets, `orbit-${theme}.svg`), orbit.desktop, "utf8"),
    fs.writeFile(path.join(assets, `orbit-mobile-${theme}.svg`), orbit.mobile, "utf8"),
  ]);
}

console.log(
  `Updated contribution orbit from ${source}: ${stats.total} contributions, ${stats.activeDays} active days, ${stats.longestStreak} day streak.`,
);
