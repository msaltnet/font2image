# font2image

Google Fonts text samples and watch-face glyph images are generated, saved, and visually checked with this project.

## Project Layout

```text
font2image/
├─ font2imageSave/          # Local Express server that renders and uploads generated glyph images
│  ├─ public/               # Generator page, canvas code, jQuery, mask asset
│  ├─ uploads/              # Generated output from POST /api
│  ├─ api.js                # Multer upload endpoint
│  └─ server.js             # Static server on port 3000
├─ font2imageVerification/  # Static verification pages and generated image sets
└─ fontView/                # Font preview page for comparing candidate fonts
```

## What Each Part Does

`font2imageSave` starts a local web server. The page at `http://localhost:3000` loads Google Fonts, draws each configured letter or word to a canvas, and uploads each generated image to `/api`. The server saves the uploaded file under `font2imageSave/uploads/`.

`font2imageVerification` contains static HTML pages that display generated image sets next to canvas-rendered reference text. It is useful for checking whether generated glyph height, baseline, colors, and naming match expectations.

`fontView` is a simpler preview page for browsing candidate font families before adding them to the generator.

## Run The Generator

```powershell
cd font2imageSave
npm install
npm start
```

Then open:

```text
http://localhost:3000
```

Generated files are written to:

```text
font2imageSave/uploads/
```

## Current Generator Settings

The active generator configuration lives in `font2imageSave/public/js/app.js`.

- `FONT_LIST`: fonts to render.
- `LETTER_LIST`: digits, weekday labels, symbols, and other text tokens to render.
- `COLORS`: vertical gradient color pairs.
- `config.gradient`: turns gradient fill on or off.
- `config.masking`: applies `public/mask.jpg` before upload when enabled.

Output filenames use this pattern:

```text
{fontIndex}_{textOrAlias}_{colorIndex}.png
```

Special filename aliases:

- `.` becomes `dot`
- `%` becomes `percent`
- `+` becomes `plus`
- `-` becomes `minus`
- `:` becomes `colon`

## Verification Workflow

1. Run the generator and create output in `font2imageSave/uploads/`.
2. Copy or move the desired output set into the matching `font2imageVerification/image*` directory.
3. Open the relevant verification HTML file in a browser.
4. Compare image rows against the canvas reference lines.

## Cleanup Notes

Generated output and installed dependencies are ignored by git going forward. Some old generated assets and `node_modules` files are already tracked in the repository history, so ignoring them does not remove them automatically.
