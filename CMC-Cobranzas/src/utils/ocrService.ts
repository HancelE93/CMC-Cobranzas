import { createWorker, Worker } from 'tesseract.js';
import { ExtractedReceiptData, parseReceiptText } from './receiptParser';

let workerPromise: Promise<Worker> | null = null;

async function getOCRWorker(): Promise<Worker> {
  if (!workerPromise) {
    workerPromise = (async () => {
      const worker = await createWorker('spa');
      return worker;
    })();
  }
  return workerPromise;
}

export async function extractVoucherData(
  file: File,
  onProgress?: (progress: number) => void
): Promise<ExtractedReceiptData> {
  const isImage = file.type.startsWith('image/') || /\.(jpg|jpeg|png|webp|bmp|gif)$/i.test(file.name);
  if (!isImage) {
    // Para PDFs u otros archivos, extraer pistas del nombre del archivo
    return parseReceiptText(file.name, 60);
  }

  try {
    const worker = await getOCRWorker();
    const ret = await worker.recognize(file);
    if (onProgress) onProgress(100);

    const fullText = ret.data?.text || '';
    const confidence = Math.round(ret.data?.confidence || 85);
    const parsed = parseReceiptText(fullText, confidence);

    // Fallback secundario con el nombre del archivo si algún campo quedó vacío
    const nameClues = parseReceiptText(file.name, 50);
    if (!parsed.fecha && nameClues.fecha) parsed.fecha = nameClues.fecha;
    if (!parsed.banco && nameClues.banco) parsed.banco = nameClues.banco;
    if (!parsed.monto && nameClues.monto) parsed.monto = nameClues.monto;

    return parsed;
  } catch {
    // Si falla el motor OCR local, fallback al análisis del nombre del archivo
    return parseReceiptText(file.name, 50);
  }
}
