import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

export type PdfOrientation = 'portrait' | 'landscape';

interface ExportDashboardPdfOptions {
  posterElement: HTMLElement;
  orientation: PdfOrientation;
  fileName: string;
}

const A4_DIMENSIONS_MM: Record<PdfOrientation, { width: number; height: number }> = {
  portrait: { width: 210, height: 297 },
  landscape: { width: 297, height: 210 },
};

const PAGE_MARGIN_MM = 6;

async function waitForAssets(element: HTMLElement): Promise<void> {
  if ('fonts' in document) {
    await document.fonts.ready;
  }

  const images = Array.from(element.querySelectorAll('img'));
  await Promise.all(
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          const done = () => {
            img.removeEventListener('load', done);
            img.removeEventListener('error', done);
            resolve();
          };
          img.addEventListener('load', done);
          img.addEventListener('error', done);
          setTimeout(done, 2500);
        }),
    ),
  );
}

export async function exportDashboardToA4Pdf({
  posterElement,
  orientation,
  fileName,
}: ExportDashboardPdfOptions): Promise<void> {
  await waitForAssets(posterElement);
  // Allow Recharts SVGs and browser layout one paint cycle after mount
  await new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  );

  const rect = posterElement.getBoundingClientRect();
  const widthPx = Math.max(1, Math.round(rect.width));
  const heightPx = Math.max(1, Math.round(rect.height));

  const captureOptions = {
    backgroundColor: '#FFFFFF',
    pixelRatio: 2,
    cacheBust: false,
    width: widthPx,
    height: heightPx,
    filter: (node: HTMLElement) => {
      if (node instanceof HTMLElement && node.classList.contains('no-print')) {
        return false;
      }
      return true;
    },
  };

  let dataUrl: string;
  try {
    dataUrl = await toPng(posterElement, captureOptions);
  } catch {
    dataUrl = await toPng(posterElement, { ...captureOptions, skipFonts: true });
  }

  const pageSize = A4_DIMENSIONS_MM[orientation];
  const printableW = pageSize.width - PAGE_MARGIN_MM * 2;
  const printableH = pageSize.height - PAGE_MARGIN_MM * 2;

  const scale = Math.min(printableW / widthPx, printableH / heightPx);
  const renderW = widthPx * scale;
  const renderH = heightPx * scale;
  const offsetX = PAGE_MARGIN_MM + (printableW - renderW) / 2;
  const offsetY = PAGE_MARGIN_MM + (printableH - renderH) / 2;

  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  pdf.addImage(dataUrl, 'PNG', offsetX, offsetY, renderW, renderH, undefined, 'FAST');
  pdf.save(fileName);
}
