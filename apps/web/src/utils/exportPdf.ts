const PAGE_MARGIN_PT = 36
const RENDER_SCALE = 2
const JPEG_QUALITY = 0.9

async function waitForImages(root: HTMLElement): Promise<void> {
  const images = [...root.querySelectorAll('img')]
  await Promise.all(
    images.map(image => image.decode().catch((error: unknown) => console.warn('PDF image not loaded', error)))
  )
}

// Rasterizes each `[data-pdf-block]` of `root` and stacks the blocks on A4 pages, then downloads the file.
// The libraries are loaded on demand, so they never weigh on the regular bundle.
export default async function exportPdf(root: HTMLElement, fileName: string): Promise<void> {
  const [{ jsPDF }, { default: html2canvas }] = await Promise.all([import('jspdf'), import('html2canvas-pro')])
  await waitForImages(root)

  const pdf = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const maxWidth = pageWidth - PAGE_MARGIN_PT * 2
  const maxHeight = pageHeight - PAGE_MARGIN_PT * 2
  let y = PAGE_MARGIN_PT

  for (const block of root.querySelectorAll<HTMLElement>('[data-pdf-block]')) {
    const canvas = await html2canvas(block, { scale: RENDER_SCALE, backgroundColor: '#ffffff', useCORS: true })
    // A block taller than a page is scaled down rather than split.
    const scale = Math.min(maxWidth / canvas.width, maxHeight / canvas.height)
    const width = canvas.width * scale
    const height = canvas.height * scale
    if (y + height > pageHeight - PAGE_MARGIN_PT) {
      pdf.addPage()
      y = PAGE_MARGIN_PT
    }
    pdf.addImage(canvas.toDataURL('image/jpeg', JPEG_QUALITY), 'JPEG', PAGE_MARGIN_PT, y, width, height)
    y += height
  }

  pdf.save(fileName)
}
