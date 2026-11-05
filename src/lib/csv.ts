/** Quotes a CSV cell and neutralises spreadsheet formula injection (cells starting with = + - @ are executed by Excel/Sheets). */
export function csvCell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}
