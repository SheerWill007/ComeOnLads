import { drawInk } from './draw'

// Drawing takes a few seconds, so it happens here, away from the page.
const SIZES = { drawing: 1400, 'drawing-small': 800 }

async function toBlob(canvas: OffscreenCanvas) {
  const webp = await canvas.convertToBlob({ type: 'image/webp', quality: 0.8 })
  // Safari can't make WebP, and gives a much bigger PNG instead.
  return webp.type === 'image/webp' ? webp : canvas.convertToBlob({ type: 'image/jpeg', quality: 0.85 })
}

function resize(from: ImageBitmap | OffscreenCanvas, longestSide: number) {
  const scale = Math.min(1, longestSide / Math.max(from.width, from.height))
  const canvas = new OffscreenCanvas(Math.round(from.width * scale), Math.round(from.height * scale))
  const context = canvas.getContext('2d', { willReadFrequently: true })!
  context.imageSmoothingQuality = 'high'
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(from, 0, 0, canvas.width, canvas.height)
  return { canvas, context }
}

onmessage = async ({ data: photo }: MessageEvent<ImageBitmap>) => {
  const { canvas, context } = resize(photo, SIZES.drawing)
  const drawing = drawInk(context.getImageData(0, 0, canvas.width, canvas.height))
  const small = resize(drawing, SIZES['drawing-small']).canvas
  postMessage({ drawing: await toBlob(drawing), 'drawing-small': await toBlob(small) })
}
