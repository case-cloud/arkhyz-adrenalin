export function validateName(name) {
  return /^[А-ЯЁа-яёA-Za-z][А-ЯЁа-яёA-Za-z\s'-]*$/.test(name.trim());
}

export function normalizePhone(raw) {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('8')) return '7' + digits.slice(1);
  if (digits.length === 11 && digits.startsWith('7')) return digits;
  if (digits.length === 10) return '7' + digits;
  return null;
}

export function formatPhone(digits) {
  return `+${digits[0]} (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7, 9)}-${digits.slice(9, 11)}`;
}

export function validatePhone(raw) {
  const n = normalizePhone(raw);
  return n ? formatPhone(n) : null;
}