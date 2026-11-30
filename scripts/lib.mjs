import icons from "./icons.json" with { type: "json" };

export const SANS =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', 'Segoe UI', 'Microsoft YaHei UI', 'PingFang SC', 'Noto Sans SC', sans-serif";

const palettes = {
  light: {
    text: "#1D1D1F",
    muted: "#6E6E73",
    faint: "#86868B",
    line: "#D2D2D7",
    hairline: "#E5E5EA",
    blue: "#0071E3",
    icon: "#86868B",
    tile: "#0071E30F",
  },
  dark: {
    text: "#F5F5F7",
    muted: "#A1A1A6",
    faint: "#86868B",
    line: "#3A3A3C",
    hairline: "#2C2C2E",
    blue: "#2997FF",
    icon: "#A1A1A6",
    tile: "#2997FF17",
  },
};

const DAY_MS = 86_400_000;
const WEEKS = 53;
let palette = palettes.light;

function setTheme(theme) {
  if (!palettes[theme]) throw new Error(`Unknown theme: ${theme}`);
  palette = palettes[theme];
}

export function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function label({
  text,
  x,
  y,
  size,
  fill = palette.text,
  weight = 500,
  tracking = 0,
  anchor = "start",
  opacity = 1,
  raw = false,
}) {
  return `<text x="${x}" y="${y}" fill="${fill}" font-family="${SANS}" font-size="${size}" font-weight="${weight}" letter-spacing="${tracking}" text-anchor="${anchor}" opacity="${opacity}">${raw ? text : escapeXml(text)}</text>`;
}

function line(x1, y1, x2, y2, color = palette.line, width = 1, opacity = 1) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" opacity="${opacity}" stroke-linecap="round"/>`;
}

function circle(cx, cy, r, fill = "none", stroke = "none", width = 1, opacity = 1, extra = "") {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}" ${extra}/>`;
}

function rect(x, y, width, height, radius, fill = "none", stroke = "none", strokeWidth = 1, opacity = 1) {
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" opacity="${opacity}"/>`;
}

function icon(slug, x, y, size, fill = palette.muted, opacity = 1, title = "") {
  const path = icons[slug];
  if (!path) throw new Error(`Unknown icon: ${slug}`);
  const scale = size / 24;
  return `<g transform="translate(${x} ${y}) scale(${scale})" opacity="${opacity}">${title ? `<title>${escapeXml(title)}</title>` : ""}<path d="${path}" fill="${fill}"/></g>`;
}

function document({ width, height, title, description, style = "", body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
<title id="title">${escapeXml(title)}</title>
<desc id="desc">${escapeXml(description)}</desc>
<defs>
  <radialGradient id="orb-fill" cx="34%" cy="28%" r="72%">
    <stop offset="0" stop-color="#D9F5FF"/>
    <stop offset="0.16" stop-color="#8FD3FF"/>
    <stop offset="0.42" stop-color="#3AA0FF"/>
    <stop offset="0.68" stop-color="#0A84FF"/>
    <stop offset="0.88" stop-color="#0060D7"/>
    <stop offset="1" stop-color="#003B91"/>
  </radialGradient>
  <radialGradient id="orb-glow" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="#5AC8FA" stop-opacity="0.28"/>
    <stop offset="0.52" stop-color="#0071E3" stop-opacity="0.1"/>
    <stop offset="1" stop-color="#0071E3" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="signal-fill" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${palette.blue}" stop-opacity="0.18"/>
    <stop offset="1" stop-color="${palette.blue}" stop-opacity="0"/>
  </linearGradient>
  <filter id="soft-blur" x="-30%" y="-30%" width="160%" height="160%">
    <feGaussianBlur stdDeviation="18"/>
  </filter>
  <filter id="orb-shadow" x="-30%" y="-30%" width="170%" height="180%">
    <feDropShadow dx="0" dy="18" stdDeviation="20" flood-color="#003B91" flood-opacity="0.16"/>
  </filter>
</defs>
<style>
  text { text-rendering: geometricPrecision; }
  ${style}
</style>
${body}
</svg>
`;
}

function cardOutline(width, height, radius) {
  return rect(1, 1, width - 2, height - 2, radius, "none", palette.line, 1);
}

function heroOrb({ cx, cy, radius, mobile = false }) {
  return `
    <g class="orb-drift">
      ${circle(cx, cy, radius + (mobile ? 50 : 74), "url(#orb-glow)")}
      ${circle(cx, cy, radius, "url(#orb-fill)", "none", 1, 1, 'filter="url(#orb-shadow)"')}
      <ellipse cx="${cx - radius * 0.3}" cy="${cy - radius * 0.42}" rx="${radius * 0.29}" ry="${radius * 0.14}" fill="#FFFFFF" opacity="0.24" filter="url(#soft-blur)"/>
      <ellipse cx="${cx + radius * 0.23}" cy="${cy + radius * 0.54}" rx="${radius * 0.48}" ry="${radius * 0.12}" fill="#003473" opacity="0.11" filter="url(#soft-blur)"/>
      ${circle(cx, cy, radius - 2, "none", "#FFFFFF", 1, 0.16)}
    </g>
  `;
}

export function renderHero({ mobile = false, theme = "light" } = {}) {
  setTheme(theme);
  if (mobile) {
    const width = 720;
    const height = 520;
    const body = `
      ${heroOrb({ cx: 552, cy: 394, radius: 78, mobile: true })}
      ${label({
        text: `Looks<tspan fill="${palette.blue}">.</tspan>`,
        x: 48,
        y: 218,
        size: 116,
        fill: palette.text,
        weight: 660,
        tracking: -6,
        raw: true,
      })}
      ${label({ text: "把复杂，做简单。", x: 50, y: 274, size: 30, fill: palette.text, weight: 520, tracking: -0.5 })}
      ${label({ text: "独立开发者，专注工具与产品。", x: 50, y: 311, size: 18, fill: palette.muted, weight: 400 })}
    `;
    return document({
      width,
      height,
      title: "Looks — 独立开发者",
      description: "把复杂，做简单。独立开发者，专注工具与产品。",
      style: `
        .orb-drift {
          animation: orb-drift 8s ease-in-out infinite;
          transform-box: fill-box;
          transform-origin: center;
        }
        @keyframes orb-drift {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        @media (prefers-reduced-motion: reduce) { .orb-drift { animation: none; } }
      `,
      body,
    });
  }

  const width = 1400;
  const height = 448;
  const body = `
    ${heroOrb({ cx: 1124, cy: 218, radius: 94 })}
    ${label({
      text: `Looks<tspan fill="${palette.blue}">.</tspan>`,
      x: 78,
      y: 250,
      size: 184,
      fill: palette.text,
      weight: 660,
      tracking: -9,
      raw: true,
    })}
    ${label({ text: "把复杂，做简单。", x: 84, y: 314, size: 34, fill: palette.text, weight: 520, tracking: -0.6 })}
    ${label({ text: "独立开发者，专注工具与产品。", x: 84, y: 360, size: 21, fill: palette.muted, weight: 400 })}
  `;
  return document({
    width,
    height,
    title: "Looks — 独立开发者",
    description: "把复杂，做简单。独立开发者，专注工具与产品。",
    style: `
      .orb-drift {
        animation: orb-drift 8s ease-in-out infinite;
        transform-box: fill-box;
        transform-origin: center;
      }
      @keyframes orb-drift {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-7px); }
      }
      @media (prefers-reduced-motion: reduce) { .orb-drift { animation: none; } }
    `,
    body,
  });
}

const workProjects = {
  panda: {
    title: "PandaTv",
    description: "面向 Windows、Android TV 与 iPad 的影视客户端。",
    mobileLines: ["面向 Windows、Android TV", "与 iPad 的影视客户端。"],
    alt: "PandaTv，面向 Windows、Android TV 与 iPad 的影视客户端。",
  },
  qiaoji: {
    title: "巧记",
    description: "在 Windows 上，打开文件就能写的 Markdown 编辑器。",
    mobileLines: ["在 Windows 上，打开文件", "就能写的 Markdown 编辑器。"],
    alt: "巧记，面向 Windows 的本地 Markdown 编辑器。",
  },
  aog: {
    title: "AOG Notes",
    description: "快速、安静的 Markdown 笔记框架。",
    mobileLines: ["快速、安静的", "Markdown 笔记框架。"],
    alt: "AOG Notes，快速、安静的 Markdown 笔记框架。",
  },
};

function projectGlyph(id, x, y, size) {
  const scale = size / 56;
  const glyphs = {
    panda: `
      ${rect(8, 14, 40, 25, 5, "none", palette.blue, 1.6)}
      ${line(18, 39, 18, 44, palette.blue, 1.6)}
      ${line(38, 39, 38, 44, palette.blue, 1.6)}
      ${line(14, 44, 42, 44, palette.blue, 1.4)}
      <path d="M24 21.5 L34 26.5 L24 31.5 Z" fill="${palette.blue}"/>
    `,
    qiaoji: `
      ${rect(11, 7, 34, 42, 5, "none", palette.blue, 1.6)}
      ${line(18, 17, 38, 17, palette.blue, 1.6)}
      ${line(18, 24, 34, 24, palette.blue, 1.6, 0.5)}
      ${line(18, 31, 37, 31, palette.blue, 1.6, 0.5)}
      ${line(18, 38, 30, 38, palette.blue, 1.6, 0.5)}
      <rect x="30" y="35" width="1.8" height="9" rx="0.9" fill="${palette.blue}"/>
    `,
    aog: `
      ${rect(10, 9, 36, 38, 5, "none", palette.blue, 1.6)}
      ${line(17, 19, 27, 19, palette.blue, 1.6)}
      ${line(30, 19, 39, 19, palette.blue, 1.6, 0.45)}
      ${line(17, 26, 39, 26, palette.blue, 1.6, 0.65)}
      ${line(17, 33, 35, 33, palette.blue, 1.6, 0.65)}
      ${line(17, 40, 29, 40, palette.blue, 1.6, 0.45)}
    `,
  };
  return `<g transform="translate(${x} ${y}) scale(${scale})">${glyphs[id]}</g>`;
}

export function renderWork(id, { mobile = false, theme = "light" } = {}) {
  setTheme(theme);
  const project = workProjects[id];
  if (!project) throw new Error(`Unknown project: ${id}`);

  if (mobile) {
    const width = 640;
    const height = 240;
    const body = `
      ${cardOutline(width, height, 26)}
      ${rect(40, 40, 62, 62, 18, palette.tile)}
      ${projectGlyph(id, 43, 43, 56)}
      ${label({ text: project.title, x: 122, y: 78, size: 34, fill: palette.text, weight: 620, tracking: -1 })}
      ${circle(586, 56, 18, "none", palette.hairline, 1)}
      <path d="M581 61 L591 51 M583 51 H591 V59" fill="none" stroke="${palette.blue}" stroke-width="1.5" stroke-linecap="round"/>
      ${label({ text: project.mobileLines[0], x: 40, y: 152, size: 21, fill: palette.muted, weight: 400 })}
      ${label({ text: project.mobileLines[1], x: 40, y: 186, size: 21, fill: palette.muted, weight: 400 })}
    `;
    return document({
      width,
      height,
      title: project.title,
      description: project.alt,
      body,
    });
  }

  const width = 1400;
  const height = 208;
  const body = `
    ${cardOutline(width, height, 28)}
    ${rect(58, 66, 76, 76, 22, palette.tile)}
    ${projectGlyph(id, 68, 76, 56)}
    ${label({ text: project.title, x: 172, y: 108, size: 42, fill: palette.text, weight: 620, tracking: -1.4 })}
    ${label({ text: project.description, x: 172, y: 150, size: 21, fill: palette.muted, weight: 400 })}
    ${circle(1328, 104, 22, "none", palette.hairline, 1)}
    <path d="M1322 110 L1334 98 M1324 98 H1334 V108" fill="none" stroke="${palette.blue}" stroke-width="1.6" stroke-linecap="round"/>
  `;
  return document({
    width,
    height,
    title: project.title,
    description: project.alt,
    body,
  });
}

const stackItems = [
  ["typescript", "TypeScript"],
  ["go", "Go"],
  ["kotlin", "Kotlin"],
  ["python", "Python"],
  ["react", "React"],
  ["nextdotjs", "Next.js"],
  ["vuedotjs", "Vue"],
  ["tailwindcss", "Tailwind CSS"],
  ["nodedotjs", "Node.js"],
  ["php", "PHP"],
  ["cloudflare", "Cloudflare"],
  ["sqlite", "SQLite"],
];

export function renderStack({ mobile = false, theme = "light" } = {}) {
  setTheme(theme);
  if (mobile) {
    const width = 640;
    const height = 220;
    const columns = [65, 167, 269, 371, 473, 575];
    const rows = [62, 158];
    const items = stackItems
      .map(([slug, name], index) => {
        const column = index % 6;
        const row = Math.floor(index / 6);
        return icon(slug, columns[column] - 19, rows[row] - 19, 38, palette.icon, 1, name);
      })
      .join("");
    return document({
      width,
      height,
      title: "Tools",
      description:
        "TypeScript、Go、Kotlin、Python、React、Next.js、Vue、Tailwind CSS、Node.js、PHP、Cloudflare、SQLite。",
      body: items,
    });
  }

  const width = 1400;
  const height = 230;
  const columns = [222, 414, 606, 798, 990, 1182];
  const rows = [64, 162];
  const items = stackItems
    .map(([slug, name], index) => {
      const column = index % 6;
      const row = Math.floor(index / 6);
      const x = columns[column];
      const y = rows[row];
      return icon(slug, x - 23, y - 23, 46, palette.icon, 1, name);
    })
    .join("");

  return document({
    width,
    height,
    title: "Tools",
    description:
      "TypeScript、Go、Kotlin、Python、React、Next.js、Vue、Tailwind CSS、Node.js、PHP、Cloudflare、SQLite。",
    body: items,
  });
}

function normalizeDays(days) {
  const parsed = days
    .map((day) => {
      const date = new Date(`${day.date}T00:00:00Z`);
      const levelMap = {
        NONE: 0,
        FIRST_QUARTILE: 1,
        SECOND_QUARTILE: 2,
        THIRD_QUARTILE: 3,
        FOURTH_QUARTILE: 4,
      };
      return {
        date: day.date,
        time: date.getTime(),
        weekday: date.getUTCDay(),
        count: Number(day.count ?? day.contributionCount ?? 0),
        level: Number.isFinite(Number(day.level))
          ? Number(day.level)
          : (levelMap[day.level] ?? 0),
      };
    })
    .sort((a, b) => a.time - b.time);
  if (!parsed.length) throw new Error("Contribution calendar is empty.");
  return parsed;
}

function activityStats(days) {
  const normalized = normalizeDays(days);
  const total = normalized.reduce((sum, day) => sum + day.count, 0);
  const activeDays = normalized.filter((day) => day.count > 0).length;

  let longestStreak = 0;
  let running = 0;
  let priorTime = null;
  for (const day of normalized) {
    if (day.count > 0) {
      running = priorTime !== null && day.time - priorTime === DAY_MS ? running + 1 : 1;
      longestStreak = Math.max(longestStreak, running);
    } else {
      running = 0;
    }
    priorTime = day.time;
  }

  const first = normalized[0];
  const firstSunday = first.time - first.weekday * DAY_MS;
  const weekTotals = Array.from({ length: WEEKS }, () => 0);
  for (const day of normalized) {
    const week = Math.floor((day.time - firstSunday) / DAY_MS / 7);
    if (week >= 0 && week < WEEKS) weekTotals[week] += day.count;
  }

  return { total, activeDays, longestStreak, weekTotals };
}

function smoothPath(points) {
  const commands = [`M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`];
  for (let index = 0; index < points.length - 1; index += 1) {
    const p0 = points[Math.max(0, index - 1)];
    const p1 = points[index];
    const p2 = points[index + 1];
    const p3 = points[Math.min(points.length - 1, index + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    commands.push(
      `C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    );
  }
  return commands.join(" ");
}

function sparkline({ x, y, width, height, values, id }) {
  const max = Math.max(...values, 1);
  const points = values.map((value, index) => ({
    x: x + (index / (values.length - 1)) * width,
    y: y + height - (value / max) * height,
  }));
  const linePath = smoothPath(points);
  const last = points[points.length - 1];
  const areaPath = `${linePath} L ${x + width} ${y + height} L ${x} ${y + height} Z`;

  return `
    <clipPath id="${id}-clip">
      <rect x="${x}" y="${y - 10}" width="${width}" height="${height + 12}" rx="2"/>
    </clipPath>
    <g clip-path="url(#${id}-clip)">
      <path d="${areaPath}" fill="url(#signal-fill)"/>
      <path class="signal-line" pathLength="1" d="${linePath}" fill="none" stroke="${palette.blue}" stroke-width="${height > 140 ? 3 : 2.4}" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    ${line(x, y + height, x + width, y + height, palette.hairline, 1)}
    <g class="signal-point">
      ${circle(last.x, last.y, 11, palette.blue, "none", 1, 0.12)}
      ${circle(last.x, last.y, 5.2, palette.blue, "#FFFFFF", 1.8)}
    </g>
  `;
}

export function renderOrbit({ days, updatedAt, theme = "light" } = {}) {
  setTheme(theme);
  const stats = activityStats(days);
  const dateText = updatedAt.replaceAll("-", ".");

  function build({ mobile }) {
    const width = mobile ? 720 : 1400;
    const height = mobile ? 600 : 300;
    const chartX = mobile ? 48 : 690;
    const chartY = mobile ? 282 : 74;
    const chartWidth = mobile ? 624 : 618;
    const chartHeight = mobile ? 180 : 150;
    const totalX = mobile ? 48 : 68;
    const totalY = mobile ? 150 : 156;
    const labelY = mobile ? 188 : 197;
    const statsY = mobile ? 222 : 234;
    const updateY = mobile ? 548 : 268;

    const body = `
      ${label({ text: String(stats.total), x: totalX, y: totalY, size: mobile ? 84 : 92, fill: palette.text, weight: 650, tracking: -3.8 })}
      ${label({ text: "contributions", x: mobile ? 51 : 72, y: labelY, size: 18, fill: palette.muted, weight: 400 })}
      ${label({
        text: `${stats.activeDays} active days · ${stats.longestStreak}-day best streak`,
        x: mobile ? 51 : 72,
        y: statsY,
        size: 14,
        fill: palette.faint,
        weight: 400,
      })}
      ${label({
        text: "Last 12 months",
        x: mobile ? 672 : 1308,
        y: mobile ? 246 : 68,
        size: 12,
        fill: palette.faint,
        weight: 400,
        anchor: "end",
      })}
      ${sparkline({
        x: chartX,
        y: chartY,
        width: chartWidth,
        height: chartHeight,
        values: stats.weekTotals,
        id: mobile ? "signal-mobile" : "signal-desktop",
      })}
      ${line(mobile ? 48 : 68, updateY - 20, width - (mobile ? 48 : 68), updateY - 20, palette.hairline, 1)}
      ${circle(mobile ? 51 : 72, updateY - 4, 3, palette.blue)}
      ${label({ text: "Updated daily by GitHub Actions", x: mobile ? 64 : 84, y: updateY, size: 11, fill: palette.faint, weight: 400 })}
      ${label({ text: dateText, x: width - (mobile ? 51 : 71), y: updateY, size: 11, fill: palette.faint, weight: 400, anchor: "end" })}
    `;

    return document({
      width,
      height,
      title: "Contribution signal",
      description: `过去 12 个月共 ${stats.total} 次贡献，${stats.activeDays} 个活跃日，最长连续 ${stats.longestStreak} 天。每日自动更新。`,
      style: `
        .signal-point {
          animation: signal-pulse 3.2s ease-in-out infinite;
          transform-box: fill-box;
          transform-origin: center;
        }
        @keyframes signal-pulse {
          0%, 100% { opacity: 0.72; }
          50% { opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .signal-point { animation: none; opacity: 1; }
        }
      `,
      body,
    });
  }

  return {
    desktop: build({ mobile: false }),
    mobile: build({ mobile: true }),
    stats,
  };
}
