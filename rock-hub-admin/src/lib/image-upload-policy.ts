export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] as const

export function validateImageUpload(file: { type: string; size: number }): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type as typeof ACCEPTED_IMAGE_TYPES[number])) {
    return 'Choose a JPEG, PNG, WebP, or AVIF image.'
  }
  if (file.size > MAX_IMAGE_UPLOAD_BYTES) return 'Images must be 5 MB or smaller.'
  return null
}

export function shouldRetryUpload(status: number, attempts: number): boolean {
  return attempts === 0 && (status === 0 || status >= 500)
}
