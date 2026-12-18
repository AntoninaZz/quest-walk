const MAX_SIDE = 1600
const QUALITY = 0.82
const OUTPUT_TYPES = ['image/webp', 'image/jpeg'] as const

function canvasToBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise(resolve => canvas.toBlob(resolve, type, QUALITY))
}

// Downscales and re-encodes in the browser, so the server only stores ~100–300 KB per photo.
export default async function compressImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)

  const context = canvas.getContext('2d')
  if (!context) return file
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  // Browsers without a WebP encoder silently return PNG, so check the result and fall back to JPEG.
  for (const type of OUTPUT_TYPES) {
    const blob = await canvasToBlob(canvas, type)
    if (blob?.type === type) return blob.size < file.size ? blob : file
  }
  return file
}
