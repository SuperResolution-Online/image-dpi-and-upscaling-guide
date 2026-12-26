#!/usr/bin/env node
/**
 * Zero-dependency image resolution, print DPI & compression density inspector.
 * Parses native PNG (IHDR), JPEG (SOF0/SOF2), and WebP (VP8/VP8L/VP8X) headers directly from disk.
 *
 * Usage:
 *   node bin/check-dpi.mjs <image1> [image2 ...] [--target-width-in=16] [--dpi=300]
 */
import fs from 'node:fs'
import path from 'node:path'

function parsePng(buf) {
  if (buf.length < 24) return null
  if (buf[0] !== 0x89 || buf[1] !== 0x50 || buf[2] !== 0x4e || buf[3] !== 0x47) return null
  return { format: 'PNG', width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
}

function parseJpeg(buf) {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null
  let offset = 2
  while (offset + 4 < buf.length) {
    if (buf[offset] !== 0xff) {
      offset += 1
      continue
    }
    const marker = buf[offset + 1]
    if (marker === 0xd9 || marker === 0xda) break
    const len = buf.readUInt16BE(offset + 2)
    if (
      marker === 0xc0 ||
      marker === 0xc1 ||
      marker === 0xc2 ||
      marker === 0xc3 ||
      marker === 0xc5 ||
      marker === 0xc9 ||
      marker === 0xca
    ) {
      if (offset + 9 <= buf.length) {
        return {
          format: marker === 0xc2 ? 'JPEG (Progressive)' : 'JPEG',
          height: buf.readUInt16BE(offset + 5),
          width: buf.readUInt16BE(offset + 7),
        }
      }
    }
    if (len < 2) break
    offset += 2 + len
  }
  return null
}

function parseWebp(buf) {
  if (buf.length < 30) return null
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') return null
  const chunk = buf.toString('ascii', 12, 16)
  if (chunk === 'VP8X' && buf.length >= 30) {
    const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16))
    const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16))
    return { format: 'WebP (VP8X)', width: w, height: h }
  }
  if (chunk === 'VP8 ' && buf.length >= 30) {
    const w = buf.readUInt16LE(26) & 0x3fff
    const h = buf.readUInt16LE(28) & 0x3fff
    return { format: 'WebP (Lossy)', width: w, height: h }
  }
  if (chunk === 'VP8L' && buf.length >= 25) {
    const bits = buf.readUInt32LE(21)
    const w = (bits & 0x3fff) + 1
    const h = ((bits >> 14) & 0x3fff) + 1
    return { format: 'WebP (Lossless)', width: w, height: h }
  }
  return null
}

function inspectImage(filePath, targetWidthIn, targetDpi) {
  const stat = fs.statSync(filePath)
  const fd = fs.openSync(filePath, 'r')
  const readSize = Math.min(stat.size, 262144)
  const buf = Buffer.alloc(readSize)
  fs.readSync(fd, buf, 0, readSize, 0)
  fs.closeSync(fd)

  const meta = parsePng(buf) || parseJpeg(buf) || parseWebp(buf)
  if (!meta) {
    return { file: path.basename(filePath), error: 'Unsupported or corrupted image header (supports PNG/JPEG/WebP)' }
  }
  const pixels = meta.width * meta.height
  const megapixels = +(pixels / 1_000_000).toFixed(2)
  const bpp = +(stat.size / Math.max(1, pixels)).toFixed(3)
  const maxPrintIn300 = `${(meta.width / 300).toFixed(1)}" × ${(meta.height / 300).toFixed(1)}"`
  const maxPrintIn150 = `${(meta.width / 150).toFixed(1)}" × ${(meta.height / 150).toFixed(1)}"`
  const requiredLongEdge = Math.round(targetWidthIn * targetDpi)
  const longEdge = Math.max(meta.width, meta.height)
  const rawScale = requiredLongEdge / Math.max(1, longEdge)
  const recommendedScale = rawScale <= 1 ? '1x (Ready)' : rawScale <= 2 ? '2x' : rawScale <= 4 ? '4x' : '8x'
  const compressionNote =
    meta.format.startsWith('JPEG') && bpp < 0.18
      ? 'Heavy JPEG compression (deblock/denoise recommended before print)'
      : bpp < 0.12
        ? 'Aggressive web compression (neural texture recovery recommended)'
        : 'Clean pixel density'

  return {
    file: path.basename(filePath),
    format: meta.format,
    dimensions: `${meta.width} × ${meta.height} px`,
    megapixels,
    fileKB: +(stat.size / 1024).toFixed(1),
    bytesPerPixel: bpp,
    printAt300Dpi: maxPrintIn300,
    printAt150Dpi: maxPrintIn150,
    targetRequirement: `${targetWidthIn}" @ ${targetDpi} DPI (${requiredLongEdge} px long edge)`,
    recommendedUpscale: recommendedScale,
    compressionNote,
  }
}

const rawArgs = process.argv.slice(2)
let targetWidthIn = 16
let targetDpi = 300
const files = []

for (const arg of rawArgs) {
  if (arg.startsWith('--target-width-in=')) {
    targetWidthIn = Math.max(1, Number(arg.split('=')[1]) || 16)
  } else if (arg.startsWith('--dpi=')) {
    targetDpi = Math.max(72, Number(arg.split('=')[1]) || 300)
  } else if (arg === '-h' || arg === '--help') {
    console.log('Usage: node bin/check-dpi.mjs <file1> [file2 ...] [--target-width-in=16] [--dpi=300]')
    process.exit(0)
  } else {
    files.push(arg)
  }
}

if (files.length === 0) {
  console.log('Usage: node bin/check-dpi.mjs <image.jpg|png|webp> [--target-width-in=16] [--dpi=300]')
  process.exit(1)
}

const results = files.map((f) => inspectImage(f, targetWidthIn, targetDpi))
console.log(JSON.stringify(results, null, 2))
