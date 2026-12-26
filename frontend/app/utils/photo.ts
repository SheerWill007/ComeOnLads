/** The pen drawing made from a photo, which is what the site shows. */
export const drawingUrl = (id: string, small = false) => `/api/images/${id}/drawing${small ? '-small' : ''}`
/** The photo itself. */
export const photoUrl = (id: string) => `/api/images/${id}`

const SMALL = 800

/** Makes the drawing, in two sizes, without holding up the page. */
function draw(photo: ImageBitmap) {
  const worker = new Worker(new URL('../ink/worker.ts', import.meta.url), { type: 'module' })
  return new Promise<Record<string, Blob>>((resolve, reject) => {
    worker.onmessage = ({ data }) => resolve(data)
    worker.onerror = () =>
      reject(createError({ statusCode: 500, data: { message: "That photo couldn't be drawn. Try again." } }))
    worker.postMessage(photo)
  }).finally(() => worker.terminate())
}

/** Saves a photo and its drawing, each with a small copy, and returns its id. */
export async function uploadPhoto(file: File, longestSide = 1800) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => {
    throw createError({
      statusCode: 415,
      data: { message: "That photo won't open. Try a JPEG or PNG." },
    })
  })
  try {
    const big = await redraw(bitmap, longestSide)
    const headers = { 'Content-Type': 'image/jpeg' }
    const { id } = await $fetch<{ id: string }>('/api/images', {
      method: 'POST',
      query: { width: big.width, height: big.height },
      headers,
      body: big.blob,
    })
    if (Math.max(big.width, big.height) > SMALL) {
      const { blob } = await redraw(bitmap, SMALL)
      await $fetch(`/api/images/${id}/small`, { method: 'PUT', headers, body: blob })
    }
    for (const [size, blob] of Object.entries(await draw(bitmap))) {
      await $fetch(`/api/images/${id}/${size}`, { method: 'PUT', headers: { 'Content-Type': blob.type }, body: blob })
    }
    return id
  } finally {
    bitmap.close()
  }
}

/**
 * Phone photos are huge and carry the place they were taken. Redrawing one
 * makes it small enough to upload and leaves that information behind.
 */
async function redraw(bitmap: ImageBitmap, longestSide: number) {
  const scale = Math.min(1, longestSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)

  const context = canvas.getContext('2d')!
  context.imageSmoothingQuality = 'high'
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)

  const blob = await new Promise<Blob>((resolve) => {
    canvas.toBlob((result) => resolve(result!), 'image/jpeg', 0.84)
  })
  return { blob, width: canvas.width, height: canvas.height }
}
