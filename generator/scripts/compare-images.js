const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('canvas');
const { ssim } = require('ssim.js');

function readArgs(argv) {
  const args = {
    ignorePixelMismatch: false,
    lowestLimit: 20,
    similarityExcludePrefixes: [],
    similarityThreshold: null
  };

  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];

    if (value === '--expected') {
      args.expected = path.resolve(argv[index + 1]);
      index += 1;
    } else if (value === '--actual') {
      args.actual = path.resolve(argv[index + 1]);
      index += 1;
    } else if (value === '--ignore-pixel-mismatch') {
      args.ignorePixelMismatch = true;
    } else if (value === '--lowest-limit') {
      args.lowestLimit = Number(argv[index + 1]);
      index += 1;
    } else if (value === '--similarity-exclude-prefix') {
      args.similarityExcludePrefixes.push(argv[index + 1]);
      index += 1;
    } else if (value === '--similarity-threshold') {
      args.similarityThreshold = Number(argv[index + 1]);
      index += 1;
    }
  }

  if (!args.expected || !args.actual) {
    throw new Error('Usage: node scripts/compare-images.js --expected <dir> --actual <dir>');
  }

  if (args.similarityThreshold !== null && (args.similarityThreshold < 0 || args.similarityThreshold > 1)) {
    throw new Error('--similarity-threshold must be between 0 and 1');
  }

  if (!Number.isFinite(args.lowestLimit) || args.lowestLimit < 1) {
    throw new Error('--lowest-limit must be a positive number');
  }

  return args;
}

function listPngFiles(dir) {
  return fs.readdirSync(dir)
    .filter((name) => name.toLowerCase().endsWith('.png'))
    .sort();
}

async function readPixels(file) {
  const image = await loadImage(file);
  const canvas = createCanvas(image.width, image.height);
  const ctx = canvas.getContext('2d');

  ctx.drawImage(image, 0, 0);

  return {
    width: image.width,
    height: image.height,
    data: ctx.getImageData(0, 0, image.width, image.height).data
  };
}

function comparePixels(expected, actual) {
  let changedPixels = 0;
  let totalDelta = 0;
  let maxDelta = 0;
  const totalPixels = expected.width * expected.height;

  for (let index = 0; index < expected.data.length; index += 4) {
    const delta =
      Math.abs(expected.data[index] - actual.data[index]) +
      Math.abs(expected.data[index + 1] - actual.data[index + 1]) +
      Math.abs(expected.data[index + 2] - actual.data[index + 2]) +
      Math.abs(expected.data[index + 3] - actual.data[index + 3]);

    if (delta > 0) {
      changedPixels += 1;
      totalDelta += delta;
      maxDelta = Math.max(maxDelta, delta);
    }
  }

  return {
    changedPixels,
    changedRatio: totalPixels === 0 ? 0 : changedPixels / totalPixels,
    maxDelta,
    meanDelta: totalPixels === 0 ? 0 : totalDelta / totalPixels
  };
}

function compositeOnBlack(source, width, height) {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  const imageData = ctx.createImageData(source.width, source.height);

  for (let index = 0; index < source.data.length; index += 4) {
    const alpha = source.data[index + 3] / 255;

    imageData.data[index] = Math.round(source.data[index] * alpha);
    imageData.data[index + 1] = Math.round(source.data[index + 1] * alpha);
    imageData.data[index + 2] = Math.round(source.data[index + 2] * alpha);
    imageData.data[index + 3] = 255;
  }

  ctx.putImageData(imageData, 0, 0);

  return {
    width,
    height,
    data: ctx.getImageData(0, 0, width, height).data
  };
}

function compareSimilarity(expected, actual) {
  const width = Math.max(expected.width, actual.width);
  const height = Math.max(expected.height, actual.height);
  const expectedImage = compositeOnBlack(expected, width, height);
  const actualImage = compositeOnBlack(actual, width, height);
  const result = ssim(expectedImage, actualImage, {
    downsample: false,
    ssim: 'weber'
  });

  return {
    score: result.mssim,
    width,
    height
  };
}

async function compareFile(expectedFile, actualFile) {
  const expected = await readPixels(expectedFile);
  const actual = await readPixels(actualFile);
  const similarity = compareSimilarity(expected, actual);

  if (expected.width !== actual.width || expected.height !== actual.height) {
    return {
      same: false,
      reason: 'dimension',
      expected: `${expected.width}x${expected.height}`,
      actual: `${actual.width}x${actual.height}`,
      similarity
    };
  }

  const diff = comparePixels(expected, actual);

  return {
    same: diff.changedPixels === 0,
    reason: diff.changedPixels === 0 ? 'identical' : 'pixels',
    similarity,
    ...diff
  };
}

function percentile(sortedValues, ratio) {
  if (sortedValues.length === 0) {
    return null;
  }

  const index = Math.min(sortedValues.length - 1, Math.max(0, Math.floor(sortedValues.length * ratio)));

  return sortedValues[index];
}

function summarizeSimilarity(results, threshold, lowestLimit, excludedPrefixes) {
  const scores = results.map((result) => result.similarity.score).sort((a, b) => a - b);
  const failed = threshold === null ? [] : results.filter((result) => result.similarity.score < threshold);
  const total = scores.reduce((sum, score) => sum + score, 0);

  return {
    threshold,
    comparedCount: results.length,
    excludedPrefixes,
    failedCount: failed.length,
    min: scores[0] ?? null,
    p05: percentile(scores, 0.05),
    median: percentile(scores, 0.5),
    mean: scores.length === 0 ? null : total / scores.length,
    max: scores[scores.length - 1] ?? null,
    lowest: results
      .slice()
      .sort((a, b) => a.similarity.score - b.similarity.score)
      .slice(0, lowestLimit)
      .map((result) => ({
        name: result.name,
        score: result.similarity.score,
        reason: result.reason,
        expected: result.expected,
        actual: result.actual
      }))
  };
}

async function main() {
  const args = readArgs(process.argv.slice(2));
  const expectedFiles = listPngFiles(args.expected);
  const actualFiles = listPngFiles(args.actual);
  const expectedSet = new Set(expectedFiles);
  const actualSet = new Set(actualFiles);
  const missing = expectedFiles.filter((name) => !actualSet.has(name));
  const extra = actualFiles.filter((name) => !expectedSet.has(name));
  const common = expectedFiles.filter((name) => actualSet.has(name));
  const mismatches = [];
  const compared = [];
  const reasonCounts = {};

  for (const name of common) {
    const result = await compareFile(path.join(args.expected, name), path.join(args.actual, name));
    const namedResult = { name, ...result };

    compared.push(namedResult);

    if (!result.same) {
      mismatches.push(namedResult);
      reasonCounts[result.reason] = (reasonCounts[result.reason] || 0) + 1;
    }
  }

  const similarityResults = compared.filter((result) => (
    !args.similarityExcludePrefixes.some((prefix) => result.name.startsWith(prefix))
  ));
  const similarity = summarizeSimilarity(
    similarityResults,
    args.similarityThreshold,
    args.lowestLimit,
    args.similarityExcludePrefixes
  );

  const report = {
    expectedDir: args.expected,
    actualDir: args.actual,
    expectedCount: expectedFiles.length,
    actualCount: actualFiles.length,
    commonCount: common.length,
    missingCount: missing.length,
    extraCount: extra.length,
    mismatchCount: mismatches.length,
    reasonCounts,
    similarity,
    missing,
    extra,
    mismatches: mismatches.slice(0, 20)
  };

  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);

  if (
    missing.length > 0 ||
    extra.length > 0 ||
    (!args.ignorePixelMismatch && mismatches.length > 0) ||
    similarity.failedCount > 0
  ) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
