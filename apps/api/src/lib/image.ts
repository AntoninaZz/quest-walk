import type { IMAGE_CONTENT_TYPES } from '@quest/shared'

type ImageContentType = (typeof IMAGE_CONTENT_TYPES)[number]

const startsWith = (bytes: Uint8Array, signature: number[], offset = 0) =>
  signature.every((byte, i) => bytes[offset + i] === byte)

// Trust the file signature, not the client-provided Content-Type.
export function detectImageType(buffer: ArrayBuffer): ImageContentType | null {
  const bytes = new Uint8Array(buffer, 0, Math.min(buffer.byteLength, 12))
  if (startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)) return 'image/webp'
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return 'image/jpeg'
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47])) return 'image/png'
  return null
}

export function imageExtension(type: ImageContentType): string {
  switch (type) {
    case 'image/webp':
      return 'webp'
    case 'image/jpeg':
      return 'jpg'
    case 'image/png':
      return 'png'
  }
}
