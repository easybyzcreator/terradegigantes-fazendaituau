export function formatPhoneBR(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '').slice(0, 11);
  if (!digits) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function formatCurrencyValueBR(value: number): string {
  const num = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatCurrencyDisplay(value: number): string {
  return `R$ ${formatCurrencyValueBR(value)}`;
}

export function maskCurrencyInputBR(raw: string): string {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '';
  const cents = parseInt(digits, 10);
  if (!Number.isFinite(cents)) return '';
  return formatCurrencyValueBR(cents / 100);
}

export function parseCurrencyInputBR(raw: string | number): number {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : 0;
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return 0;
  const cents = parseInt(digits, 10);
  return Number.isFinite(cents) ? cents / 100 : 0;
}

export function formatSmartContactInput(raw: string): string {
  // If user is typing an email (contains letters or @), keep untouched
  if (/[a-zA-Z@]/.test(raw)) return raw;
  return formatPhoneBR(raw);
}
