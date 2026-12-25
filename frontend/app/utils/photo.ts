export const photoUrl = (id: string) => `/api/images/${id}`

/** Saves a newly chosen photo and returns its id. Anything else comes back as it was. */
export async function savePhoto(photo: Photo, longestSide: number) {
  if (!(photo instanceof File)) return photo
  const { id } = await $fetch<{ id: string }>('/api/images', {
    method: 'POST',
    headers: { 'Content-Type': 'image/jpeg' },
    body: await shrink(photo, longestSide),
  })
  return id
}

/**
 * Phone photos are huge and carry the place they were taken. Redrawing one
 * makes it small enough to upload and leaves that information behind.
 */
async function shrink(file: File, longestSide: number) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => {
    throw createError({
      statusCode: 415,
      data: { message: "That photo won't open. Try a JPEG or PNG." },
    })
  })
  const scale = Math.min(1, longestSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)

  const context = canvas.getContext('2d')!
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  return new Promise<Blob>((resolve) => {
    canvas.toBlob((blob) => resolve(blob!), 'image/jpeg', 0.84)
  })
}
