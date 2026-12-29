import { isWebp } from '@shared/artwork'

async function webp(bitmap: ImageBitmap, length: number, target: number) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) throw Error('Trình duyệt chưa hỗ trợ xử lý hình ảnh.')
  let scale = Math.min(1, length / Math.max(bitmap.width, bitmap.height))
  for (const quality of [0.88, 0.79, 0.72, 0.68, 0.65]) {
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    context.imageSmoothingQuality = 'high'
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const url = canvas.toDataURL('image/webp', quality)
    if (!isWebp(url)) throw Error('Trình duyệt chưa hỗ trợ xuất ảnh WebP.')
    if (url.length <= target) return url
    scale *= Math.min(0.88, Math.sqrt(target / url.length))
  }
  throw Error('Ảnh còn quá lớn. Hãy thử ảnh có độ phân giải thấp hơn.')
}

export async function prepareImage(file: File, person: boolean) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
    throw Error('Chọn ảnh PNG, JPG hoặc WebP.')
  if (file.size > 12 * 1024 * 1024) throw Error('Mỗi ảnh gốc tối đa 12 MB.')
  const bitmap = await createImageBitmap(file).catch(() => { throw Error('Không đọc được ảnh này.') })
  try {
    const image = await webp(bitmap, person ? 960 : 1536, person ? 95_000 : 168_000)
    const preview = person ? '' : await webp(bitmap, 360, 24_000)
    return { image, preview }
  } finally {
    bitmap.close()
  }
}
