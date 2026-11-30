import { readFile } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"

/**
 * A photograph from public/, cut to the size a share card needs, as a PNG data URI (November 2026).
 *
 * Satori can't read WebP, which is what the site's photographs are, so the file goes through sharp: cropped to
 * exactly `width` x `height` (cover, from `position`), optionally black and white, and returned as a PNG. Doing the
 * crop here, rather than with object-fit in the card, keeps the bytes Satori embeds to the size it draws.
 *
 * Returns null if the file can't be read, so a missing photograph costs the card its picture, never the card.
 */
export async function ogPhoto(
  publicPath: string,
  width: number,
  height: number,
  { grayscale = false, position = "centre" }: { grayscale?: boolean; position?: string } = {}
): Promise<string | null> {
  try {
    const buf = await readFile(path.join(process.cwd(), "public", publicPath))
    let img = sharp(buf).resize(width, height, { fit: "cover", position })
    if (grayscale) img = img.grayscale()
    const png = await img.png().toBuffer()
    return `data:image/png;base64,${png.toString("base64")}`
  } catch {
    return null
  }
}

/** DEVSA's alternate logo (white body), for dark cards, as a data URI. Null if unreadable. */
export async function ogAltLogo(): Promise<string | null> {
  try {
    const svg = await readFile(path.join(process.cwd(), "public", "branding", "devsa-alt-logo.svg"))
    return `data:image/svg+xml;base64,${svg.toString("base64")}`
  } catch {
    return null
  }
}
