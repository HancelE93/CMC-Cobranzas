export interface ExtractedReceiptData {
  banco?: string;
  monto?: number;
  fecha?: string;
  numeroTransaccion?: string;
  numeroFactura?: string;
  ordenante?: string;
  beneficiario?: string;
  referencia?: string;
  rawText: string;
  confianza: number;
}

const MONTHS: Record<string, string> = {
  ene: '01', feb: '02', mar: '03', abr: '04', may: '05', jun: '06',
  jul: '07', ago: '08', sep: '09', set: '09', oct: '10', nov: '11', dic: '12'
};

const BANK_CATALOG = [
  { name: 'Banco Pichincha', patterns: [/banco\s+pichincha/i, /\bpichincha\b/i, /\bdeuna\b/i] },
  { name: 'Banco del Pacífico', patterns: [/banco\s+del\s+pac[ií]fico/i, /banco\s+pac[ií]fico/i, /\bpac[ií]fico\b/i, /\bbdp\b/i, /interm[aá]tico/i] },
  { name: 'Banco Guayaquil', patterns: [/banco\s+guayaquil/i, /\bguayaquil\b/i, /banco\s+de\s+guayaquil/i] },
  { name: 'Produbanco', patterns: [/produbanco/i, /promerica/i, /grupo\s+promerica/i] },
  { name: 'Banco Bolivariano', patterns: [/banco\s+bolivariano/i, /\bbolivariano\b/i, /24online/i, /24m[oó]vil/i] },
  { name: 'Banco Internacional', patterns: [/banco\s+internacional/i, /\binternacional\b/i] },
  { name: 'Banco General Rumiñahui', patterns: [/rumi[nñ]ahui/i, /\bbgr\b/i] },
  { name: 'Banco Solidario', patterns: [/solidario/i] },
  { name: 'Banco de Loja', patterns: [/banco\s+de\s+loja/i, /\bloja\b/i] },
  { name: 'Banco del Austro', patterns: [/banco\s+del?\s*austro/i, /\baustro\b/i] },
  { name: 'Cooperativa JEP', patterns: [/coop(erativa)?\s+jep/i, /\bjep\b/i] },
  { name: 'Cooperativa Policía Nacional', patterns: [/polic[ií]a\s+nacional/i, /\bcpn\b/i] },
  { name: 'Cooperativa Alianza del Valle', patterns: [/alianza\s+del\s+valle/i] },
  { name: 'Cooperativa 29 de Octubre', patterns: [/29\s+de\s+octubre/i] },
  { name: 'Mutualista Pichincha', patterns: [/mutualista\s+pichincha/i] },
  { name: 'PayPhone', patterns: [/payphone/i] },
  { name: 'Deuna', patterns: [/deuna/i] },
  { name: 'PayPal', patterns: [/paypal/i] }
];

function cleanNumber(str: string): number {
  if (!str) return NaN;
  let clean = str.replace(/[oO]/g, '0').replace(/[\$\sUSDusdeurEUR§]/g, '');
  if (clean.includes(',') && clean.includes('.')) {
    const lastComma = clean.lastIndexOf(',');
    const lastDot = clean.lastIndexOf('.');
    clean = lastComma > lastDot ? clean.replace(/\./g, '').replace(',', '.') : clean.replace(/,/g, '');
  } else if (clean.includes(',')) {
    clean = clean.replace(',', '.');
  }
  return parseFloat(clean);
}

export function parseReceiptText(text: string, baseConfidence = 90): ExtractedReceiptData {
  const res: ExtractedReceiptData = { rawText: text, confianza: baseConfidence };

  // 1. Detect Bank: earliest occurrence in header, penalizing destination bank matches
  let minScore = Infinity;
  for (const b of BANK_CATALOG) {
    for (const p of b.patterns) {
      const match = text.match(p);
      if (match && match.index !== undefined) {
        const prefix = text.slice(Math.max(0, match.index - 50), match.index);
        const isDestination = /(?:banco\s+destino|instituci[oó]n\s+destino|cuenta\s+destino|para\s*:|hacia\s*:)/i.test(prefix);
        const score = match.index + (isDestination ? 10000 : 0);
        if (score < minScore) {
          minScore = score;
          res.banco = b.name;
        }
      }
    }
  }

  // 2. Detect Monto (Priority 1: Labeled totals, Priority 2: Transaction outcomes, Priority 3: Currency line)
  const amountPatterns = [
    /(?:valor\s+total|importe\s+total|total\s+a\s+pagar|total\s+debitado|total\s+factura|monto\s+total|monto\s+transferido|valor\s+transferido|cantidad\s+transferida|monto\s+pagado|total)\s*[:=\-]?\s*[$Ss§]?\s*([0-9]{1,4}(?:[\s.,][0-9]{3})*(?:[\s.,][0-9oO]{2})?)/i,
    /(?:transferencia\s+exitosa|pago\s+exitoso|transacci[oó]n\s+exitosa|abono\s+exitoso)\D{0,15}[$Ss§]?\s*([0-9]{1,4}(?:[\s.,][0-9]{3})*(?:[\s.,][0-9oO]{2})?)/i,
    /(?:monto|valor|importe|abono|debito)\s*[:=\-]?\s*[$Ss§]?\s*([0-9]{1,4}(?:[\s.,][0-9]{3})*(?:[\s.,][0-9oO]{2})?)/i,
    /(?:[\$§]|USD|US\$)\s*([0-9]{1,4}(?:[\s.,][0-9]{3})*(?:[\s.,][0-9oO]{2})?)/i,
    /([0-9]{1,4}(?:[\s.,][0-9]{3})*(?:[\s.,][0-9oO]{2}))\s*(?:USD|US\$|[\$§]|d[oó]lares)/i,
    /(?:^|[\r\n])\s*[$Ss§]?\s*([0-9]{1,4}(?:[\s.,][0-9]{3})*[.,][0-9oO]{2})\s*(?:$|[\r\n])/m,
  ];
  for (const pat of amountPatterns) {
    const match = text.match(pat);
    if (match) {
      const val = cleanNumber(match[1]);
      if (!isNaN(val) && val > 0) {
        res.monto = val;
        break;
      }
    }
  }

  // 3. Detect Date (Spanish written date or numerical DD/MM/YYYY or YYYY-MM-DD)
  const dateMatch = text.match(/([0-3]?[0-9])\s+(?:de\s+)?([a-zA-ZáéíóúÁÉÍÓÚ]{3,12})\.?\s+(?:de\s+)?(20[2-9][0-9])/i);
  if (dateMatch) {
    const day = dateMatch[1].padStart(2, '0');
    const mKey = dateMatch[2].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').slice(0, 3);
    res.fecha = `${dateMatch[3]}-${MONTHS[mKey] || '01'}-${day}`;
  } else {
    const numMatch = text.match(/([0-3]?[0-9])[\/\-\.]([0-1]?[0-9])[\/\-\.](20[2-9][0-9])/);
    if (numMatch) {
      res.fecha = `${numMatch[3]}-${numMatch[2].padStart(2, '0')}-${numMatch[1].padStart(2, '0')}`;
    } else {
      const isoMatch = text.match(/(20[2-9][0-9])[\/\-\.]([0-1]?[0-9])[\/\-\.]([0-3]?[0-9])/);
      if (isoMatch) res.fecha = `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`;
    }
  }

  // 4. Detect Number of Transaction / Comprobante / Secuencia
  const txMatch = text.match(/(?:comprobante|transacci[oó]n|referencia|operaci[oó]n|secuencia|control)\D*([0-9]{5,15})/i) ||
                  text.match(/(?:n[oº\.]*|n[uú]mero|num|nro|id)\D*([0-9]{6,15})/i);
  if (txMatch) res.numeroTransaccion = txMatch[1];

  // 5. Detect Invoice Number (SRI standard 001-001-000004925 or generic Factura #)
  const invMatch = text.match(/([0-9]{3}-[0-9]{3}-[0-9]{7,9})/i) ||
                   text.match(/factura\s*(?:n[oº\.]*|nro|#)?\s*([0-9A-Za-z\-]+)/i);
  if (invMatch) res.numeroFactura = invMatch[1];

  // 6. Detect Ordenante / Titular
  const senderMatch = text.match(/(?:ordenante|titular|remitente|pagador|de:)\s*[:=\-]?\s*([A-Za-zÁÉÍÓÚáéíóúÑñ ]{4,35})/i) ||
                      text.match(/\nDe\s+([A-Za-zÁÉÍÓÚáéíóúÑñ ]{4,35})/i);
  if (senderMatch) res.ordenante = senderMatch[1].trim();

  return res;
}
