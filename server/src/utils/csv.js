export function escapeCsv(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export function toCsv(rows) {
  return rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n') + '\r\n';
}
