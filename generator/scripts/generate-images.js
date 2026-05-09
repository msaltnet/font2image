const fs = require('fs');
const path = require('path');
const { createCanvas } = require('canvas');
const fontkit = require('fontkit');
const {
  BASELINE,
  CANVAS_HEIGHT,
  FONT_SIZE,
  createJobs,
  letters,
  repoDir,
  rootDir
} = require('./font-image-config');

const FONT_CACHE_DIR = path.join(rootDir, '.font-cache');

function readArgs(argv) {
  const args = {
    forceDownload: false,
    outDir: path.join(repoDir, 'generated-output', 'image_1009'),
    limit: Infinity
  };

  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];

    if (value === '--out') {
      args.outDir = path.resolve(argv[index + 1]);
      index += 1;
    } else if (value === '--limit') {
      args.limit = Number(argv[index + 1]);
      index += 1;
    } else if (value === '--refresh-fonts') {
      args.forceDownload = true;
    }
  }

  if (!Number.isFinite(args.limit) || args.limit < 1) {
    args.limit = Infinity;
  }

  return args;
}

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function getGoogleFontCssUrl(font) {
  const family = encodeURIComponent(font.googleFamily).replace(/%20/g, '+');
  const text = encodeURIComponent(Array.from(new Set(letters.join(''))).join(''));

  return `https://fonts.googleapis.com/css2?family=${family}&display=swap&text=${text}`;
}

function getCachedFontPath(font) {
  return path.join(FONT_CACHE_DIR, `${slugify(font.googleFamily)}.font`);
}

async function fetchText(url) {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 font2image Node generator'
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
  }

  return response.text();
}

async function fetchBuffer(url) {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 font2image Node generator'
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
  }

  return Buffer.from(await response.arrayBuffer());
}

async function ensureGoogleFont(font, forceDownload) {
  const cachedFont = getCachedFontPath(font);
  const cssUrl = getGoogleFontCssUrl(font);
  let css;
  let match;

  if (!forceDownload && fs.existsSync(cachedFont)) {
    return cachedFont;
  }

  fs.mkdirSync(FONT_CACHE_DIR, { recursive: true });
  css = await fetchText(cssUrl);
  match = css.match(/url\((https:\/\/[^)]+)\)\s+format\(['"][^'"]+['"]\)/);

  if (!match) {
    throw new Error(`Could not find a font URL for ${font.googleFamily}`);
  }

  fs.writeFileSync(cachedFont, await fetchBuffer(match[1]));

  return cachedFont;
}

async function loadFont(font, forceDownload) {
  return fontkit.openSync(await ensureGoogleFont(font, forceDownload));
}

function drawPath(ctx, commands) {
  ctx.beginPath();

  commands.forEach((command) => {
    if (command.command === 'moveTo') {
      ctx.moveTo(command.args[0], command.args[1]);
    } else if (command.command === 'lineTo') {
      ctx.lineTo(command.args[0], command.args[1]);
    } else if (command.command === 'bezierCurveTo') {
      ctx.bezierCurveTo(
        command.args[0],
        command.args[1],
        command.args[2],
        command.args[3],
        command.args[4],
        command.args[5]
      );
    } else if (command.command === 'quadraticCurveTo') {
      ctx.quadraticCurveTo(command.args[0], command.args[1], command.args[2], command.args[3]);
    } else if (command.command === 'closePath') {
      ctx.closePath();
    }
  });
}

function textToGlyphs(font, text) {
  const scale = FONT_SIZE / font.unitsPerEm;
  const run = font.layout(text);
  const glyphs = [];
  let x = 0;

  for (let index = 0; index < run.glyphs.length; index += 1) {
    const glyph = run.glyphs[index];
    const position = run.positions[index];

    glyphs.push({
      commands: glyph.path.commands,
      scale,
      x: x + position.xOffset * scale,
      y: position.yOffset * scale
    });

    x += position.xAdvance * scale;
  }

  return {
    advanceWidth: x,
    glyphs
  };
}

function renderGlyph(font, text, color) {
  const glyphRun = textToGlyphs(font, text);
  const width = Math.max(1, Math.round(glyphRun.advanceWidth));
  const height = CANVAS_HEIGHT;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  const maskCanvas = createCanvas(width, height);
  const maskCtx = maskCanvas.getContext('2d');
  const gradient = ctx.createLinearGradient(width / 2, 0, width / 2, height);

  gradient.addColorStop(0.2, color[0]);
  gradient.addColorStop(0.8, color[1]);

  glyphRun.glyphs.forEach((glyph) => {
    maskCtx.save();
    maskCtx.translate(glyph.x, BASELINE - glyph.y);
    maskCtx.scale(glyph.scale, -glyph.scale);
    maskCtx.fillStyle = '#000';
    drawPath(maskCtx, glyph.commands);
    maskCtx.fill();
    maskCtx.restore();
  });

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(maskCanvas, 0, 0);

  return canvas.toBuffer('image/png');
}

function ensureCleanDirectory(dir) {
  fs.mkdirSync(dir, { recursive: true });
  fs.readdirSync(dir).forEach((name) => {
    if (name.toLowerCase().endsWith('.png')) {
      fs.rmSync(path.join(dir, name), { force: true });
    }
  });
}

async function main() {
  const args = readArgs(process.argv.slice(2));
  const fontCache = new Map();
  const jobs = createJobs().slice(0, args.limit);

  ensureCleanDirectory(args.outDir);

  for (let index = 0; index < jobs.length; index += 1) {
    const job = jobs[index];
    const cacheKey = job.font.googleFamily;

    if (!fontCache.has(cacheKey)) {
      fontCache.set(cacheKey, await loadFont(job.font, args.forceDownload));
    }

    const font = fontCache.get(cacheKey);
    const outputFile = path.join(args.outDir, job.filename);
    const buffer = renderGlyph(font, job.text, job.color);

    fs.writeFileSync(outputFile, buffer);
    process.stdout.write(`[${index + 1}/${jobs.length}] ${job.filename}\n`);
  }

  process.stdout.write(`Generated ${jobs.length} files in ${args.outDir}\n`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
