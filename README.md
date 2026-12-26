# Image DPI & Neural Upscaling Technical Guide

A lightweight, zero-dependency CLI utility and practical engineering handbook for inspecting pixel dimensions, print-DPI readiness, web compression density, and modern neural image upscaling workflows.

- **Interactive Web Handbook & Print DPI Calculator (GitHub Pages)**:
  `https://superresolution-online.github.io/image-dpi-and-upscaling-guide/`
- **Online 4K/8K Neural Upscaler & AI Texture Recovery Reference**:
  [SuperResolution Online](https://superresolution.online/)

## Quick Start (Zero-Dependency CLI)

Inspect any local `.png`, `.jpg`, or `.webp` image right from your terminal without installing native bindings (`sharp` / `ImageMagick` not required):

```bash
node bin/check-dpi.mjs ./photo.jpg --target-width-in=24 --dpi=300
```

Example output:

```json
[
  {
    "file": "photo.jpg",
    "format": "JPEG",
    "dimensions": "1200 × 800 px",
    "megapixels": 0.96,
    "fileKB": 148.2,
    "bytesPerPixel": 0.158,
    "printAt300Dpi": "4.0\" × 2.7\"",
    "printAt150Dpi": "8.0\" × 5.3\"",
    "targetRequirement": "24\" @ 300 DPI (7200 px long edge)",
    "recommendedUpscale": "8x",
    "compressionNote": "Heavy JPEG compression (deblock/denoise recommended before print)"
  }
]
```

## Print Resolution Reference Table (300 DPI Gallery Standard)

| Target Print Size | Inches | Minimum Pixels (150 DPI Wall) | Optimal Pixels (300 DPI Close-Up) | Typical 1080p Input Scale |
| :--- | :--- | :--- | :--- | :--- |
| Standard Photo | 5" × 7" | 750 × 1050 px | 1500 × 2100 px | 1× – 2× |
| Framed Desk Print | 8" × 10" | 1200 × 1500 px | 2400 × 3000 px | 2× |
| Poster / Portfolio | 16" × 20" | 2400 × 3000 px | 4800 × 6000 px | 4× |
| Large Wall Canvas | 24" × 36" | 3600 × 5400 px | 7200 × 10800 px | 4× – 8× |

## Included Multilingual Technical Guides (`docs/`)

1. **4K Upscaling & Real Print DPI Prep (EN)** — `docs/4k-upscaling-and-print-dpi.html`
2. **Fixing Waxy / Plastic Skin in AI-Generated Portraits (EN)** — `docs/fixing-ai-image-plastic-skin.html`
3. **Cómo eliminar el aspecto plástico de imágenes generadas con IA (ES)** — `docs/es-quitar-aspecto-plastico-ia.html`
4. **4K-Bilder druckfertig skalieren ohne Detailverlust (DE)** — `docs/de-4k-bilder-druckfertig-skalieren.html`

## Deploying Docs to GitHub Pages

1. Push this repository to `SuperResolution-Online/image-dpi-and-upscaling-guide`.
2. Open **Settings → Pages → Build and deployment**.
3. Set **Source** to `Deploy from a branch`, **Branch** to `main`, and **Folder** to `/docs`.
4. Save — your static handbook and interactive calculator will be live at:
   `https://superresolution-online.github.io/image-dpi-and-upscaling-guide/`

## License

MIT
