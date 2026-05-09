# font2image

Generate gradient PNG glyph images from Google Fonts with a Node CLI.

## Project Layout

```text
font2image/
├─ generator/
│  ├─ scripts/
│  │  ├─ generate-images.js      # Downloads fonts and generates PNG files
│  │  ├─ compare-images.js       # Compares generated PNGs against a baseline
│  │  └─ font-image-config.js    # Fonts, text tokens, colors, size settings
│  ├─ package.json
│  └─ package-lock.json
├─ legacy-output/                # Local archived baseline output, ignored by git
└─ generated-output/             # Local generated output, ignored by git
```

## Install

```powershell
cd C:\OneDrive\01_code\font2image\generator
npm install
```

`canvas` is a native dependency. If install fails on another machine, check that the Node version supports the available prebuilt `canvas` binary.

## Generate Images

```powershell
npm run generate
```

The first run downloads the configured Google Fonts and caches them here:

```text
generator/.font-cache/
```

Generated PNG files are written here:

```text
generated-output/image_1009/
```

To force a fresh font download:

```powershell
node scripts/generate-images.js --refresh-fonts
```

To generate only a small sample:

```powershell
npm run generate:sample
```

To choose a custom output directory:

```powershell
node scripts/generate-images.js --out C:\temp\font-images
```

You can combine options:

```powershell
node scripts/generate-images.js --limit 20 --refresh-fonts --out C:\temp\font-images
```

## Compare Output

The old baseline output was archived locally at:

```text
legacy-output/image_1009/
```

Compare the current generated output against it:

```powershell
npm run compare:legacy
```

The strict comparison checks filename coverage, dimensions, and pixels. The current generator creates the same 920 filenames with no missing or extra files, but it is not pixel-identical to the old browser-generated baseline because the rendering engine and current Google Fonts output differ.

For a visual similarity check, run:

```powershell
npm run compare:similarity
```

This uses SSIM, a 0 to 1 structural similarity score where values closer to 1 are more similar. The script still reports strict pixel and dimension differences, but `compare:similarity` ignores those as failures and instead fails only when the SSIM score is below the configured threshold. The current threshold is `0.9`.

To tune the threshold manually:

```powershell
node scripts/compare-images.js --expected ..\legacy-output\image_1009 --actual ..\generated-output\image_1009 --ignore-pixel-mismatch --similarity-threshold 0.95
```

## Configure

Edit:

```text
generator/scripts/font-image-config.js
```

Main settings:

- `fonts`: Google Fonts family names.
- `letters`: digits, weekday labels, symbols, and other text tokens.
- `colors`: vertical gradient color pairs.
- `FONT_SIZE`, `CANVAS_HEIGHT`, `BASELINE`: output sizing.

Output filenames use:

```text
{fontIndex}_{textOrAlias}_{colorIndex}.png
```

Special filename aliases:

- `.` becomes `dot`
- `%` becomes `percent`
- `+` becomes `plus`
- `-` becomes `minus`
- `:` becomes `colon`

## Notes

Generated output, cached fonts, archived baseline output, and installed dependencies are ignored by git. The old browser/server workflow and manual verification pages were removed; this project is now CLI-only and creates PNG files directly from a Node script.
